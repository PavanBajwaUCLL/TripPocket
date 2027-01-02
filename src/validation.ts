// Keep these rules equal to the password settings in Supabase Auth.
const PASSWORD_RULES = [
  { pattern: /^.{8,}$/s, description: '8 characters' },
  { pattern: /[a-z]/, description: 'a lowercase letter' },
  { pattern: /[A-Z]/, description: 'an uppercase letter' },
  { pattern: /[0-9]/, description: 'a number' },
];

export const PASSWORD_HINT =
  'At least 8 characters, with an uppercase letter, a lowercase letter and a number';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getEmailError(email: string): string | undefined {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))
    ? undefined
    : 'Check your email address. It looks like name@example.com.';
}

/** Names only the rules the password does not meet yet. */
export function getPasswordError(password: string): string | undefined {
  const missing = PASSWORD_RULES.filter(
    ({ pattern }) => !pattern.test(password),
  ).map(({ description }) => description);
  if (missing.length === 0) return undefined;

  const last = missing[missing.length - 1];
  const others = missing.slice(0, -1).join(', ');
  return `Password needs at least ${others === '' ? last : `${others} and ${last}`}.`;
}
