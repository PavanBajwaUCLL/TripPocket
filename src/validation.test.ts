import { describe, expect, it } from 'vitest';
import { getEmailError, getPasswordError, normalizeEmail } from './validation';

describe('normalizeEmail', () => {
  it('removes spaces and capital letters', () => {
    expect(normalizeEmail('  Pavan@Example.COM ')).toBe('pavan@example.com');
  });
});

describe('getEmailError', () => {
  it.each(['a@b.be', ' Name.Last+tag@mail.example.com '])('accepts "%s"', (email) => {
    expect(getEmailError(email)).toBeUndefined();
  });

  it.each(['', 'name', 'name@', '@mail.com', 'name@mail', 'a b@mail.com'])(
    'refuses "%s"',
    (email) => {
      expect(getEmailError(email)).toBe('Check your email address. It looks like name@example.com.');
    },
  );
});

describe('getPasswordError', () => {
  it('accepts a password that meets every rule', () => {
    expect(getPasswordError('Abcdefg1')).toBeUndefined();
  });

  it.each([
    ['Abcdef1', 'Password needs at least 8 characters.'],
    ['ABCDEFG1', 'Password needs at least a lowercase letter.'],
    ['abcdefg1', 'Password needs at least an uppercase letter.'],
    ['Abcdefgh', 'Password needs at least a number.'],
    ['abcdefgh', 'Password needs at least an uppercase letter and a number.'],
    [
      '',
      'Password needs at least 8 characters, a lowercase letter, an uppercase letter and a number.',
    ],
  ])('explains what "%s" is missing', (password, message) => {
    expect(getPasswordError(password)).toBe(message);
  });
});
