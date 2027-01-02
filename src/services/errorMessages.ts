import { FileError } from './fileError';

export const OFFLINE_MESSAGE = 'You’re offline. Connect to the internet and try again.';
export const UNREACHABLE_MESSAGE =
  'We can’t reach TripPocket. Check your connection and try again.';
export const SERVER_MESSAGE =
  'Our server has a problem right now. Try again in a moment.';
const FALLBACK_MESSAGE = 'That didn’t work. Please try again.';

/** What went wrong and what to do about it, for the error codes of the database. */
const CODE_MESSAGES: Record<string, string> = {
  // The row is gone, for example deleted on another device.
  PGRST116: 'This no longer exists. Go back to see the latest version.',
  '23503': 'This no longer exists. Go back to see the latest version.',
  PGRST301: 'You’ve been signed out. Sign in again to continue.',
  PGRST303: 'You’ve been signed out. Sign in again to continue.',
  '42501': 'You don’t have access to this. Sign in again and retry.',
  '23505': 'This already exists. Change it a little and try again.',
  '23514': 'Something in the form isn’t right. Check it and try again.',
  '22001': 'One of your texts is too long. Make it shorter and try again.',
  '57014': SERVER_MESSAGE,
};

export function getDataErrorMessage(error: unknown): string {
  if (error instanceof FileError) return error.message;
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  if (typeof code === 'string' && code in CODE_MESSAGES) return CODE_MESSAGES[code];
  if (typeof message !== 'string') return FALLBACK_MESSAGE;
  if (message === 'No network connection') return OFFLINE_MESSAGE;
  if (message === 'Not signed in') return CODE_MESSAGES.PGRST301;
  if (/fetch|network|timed? ?out|aborted/i.test(message)) return UNREACHABLE_MESSAGE;
  return FALLBACK_MESSAGE;
}
