import { AuthError, isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import type { User } from '../types/User';
import { clearLocalFiles } from './localFileService';
import { clearSaved, readSaved, save } from './savedDataService';

const EMAIL_IN_USE = 'An account with this email already exists. Try signing in.';

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Incorrect email or password.',
  user_already_exists: EMAIL_IN_USE,
  email_exists: EMAIL_IN_USE,
  email_address_invalid: 'Enter a valid email address.',
  email_not_confirmed: 'Confirm your email address first.',
  email_address_not_authorized: 'We cannot send emails to this address yet.',
  otp_expired: 'This code is incorrect or has expired.',
  over_email_send_rate_limit: 'Too many emails sent. Please try again later.',
  over_request_rate_limit: 'Too many attempts. Please try again later.',
  reauthentication_needed: 'Sign out and in again first, then change your password.',
  same_password: 'Choose a password that differs from your current one.',
  weak_password: 'This password is too weak. Choose a stronger one.',
  unexpected_failure: 'Our server could not complete this. Please try again later.',
  signup_disabled: 'Creating an account is not possible at the moment.',
};

export function getAuthErrorMessage(error: unknown): string {
  if (isAuthError(error)) {
    if (error.name === 'AuthRetryableFetchError') {
      return 'No connection. Check your internet and try again.';
    }
    if (error.code !== undefined && error.code in ERROR_MESSAGES) {
      return ERROR_MESSAGES[error.code];
    }
  }
  return 'Something went wrong. Please try again.';
}

function toUser({ user, access_token }: Session): User {
  const name: unknown = user.user_metadata.full_name;
  return {
    id: user.id,
    email: user.email ?? '',
    name: typeof name === 'string' ? name : '',
    token: access_token,
  };
}

const SAVED_USER = 'user';

/** True when there is a session, but it cannot be renewed without internet. */
async function isSessionOutOfReach(): Promise<boolean> {
  const { data, error } = await supabase.auth.getSession();
  return data.session !== null || isAuthRetryableFetchError(error);
}

/**
 * Reports the user now and after every change. The last user is saved on the
 * device, because Supabase reports no session when it has expired offline.
 */
export function onUserChange(callback: (user: User | null) => void): () => void {
  let isKnown = false;
  const savedUser = readSaved<User>(SAVED_USER);

  const reportSignedOut = () => {
    isKnown = true;
    clearSaved();
    clearLocalFiles().catch(() => undefined);
    callback(null);
  };

  savedUser.then((user) => {
    if (user !== null && !isKnown) callback(user);
  });

  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (session !== null) {
      isKnown = true;
      const user = toUser(session);
      // The token stays in the secure storage of the session.
      save(SAVED_USER, { ...user, token: '' });
      callback(user);
    } else if (event === 'INITIAL_SESSION') {
      // Supabase does not allow other auth calls during this event.
      setTimeout(async () => {
        const hasUser = (await savedUser) !== null;
        const isOutOfReach = hasUser && (await isSessionOutOfReach());
        if (!isKnown && !isOutOfReach) reportSignedOut();
      }, 0);
    } else {
      reportSignedOut();
    }
  });
  return () => data.subscription.unsubscribe();
}

export async function login(email: string, password: string): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return toUser(data.session);
}

export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<void> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  if (error) throw error;
  // Only happens when "Confirm email" is on in Supabase, which this app does not use.
  if (data.session === null) {
    throw new AuthError('Email not confirmed', 400, 'email_not_confirmed');
  }
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

export async function sendRecoveryCode(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

export async function verifyRecoveryCode(
  email: string,
  code: string,
): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    email,
    token: code,
    type: 'recovery',
  });
  if (error) throw error;
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}
