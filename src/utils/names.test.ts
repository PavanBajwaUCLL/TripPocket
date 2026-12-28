import { describe, expect, it } from 'vitest';
import { getTakenNameError } from './names';

describe('getTakenNameError', () => {
  it('asks for a last name when the name is taken', () => {
    expect(getTakenNameError('Emma', ['Liam', 'Emma'])).toBe(
      'Emma is already here. Add a last name.',
    );
    expect(getTakenNameError(' emma ', ['Emma'])).toBeDefined();
  });

  it('accepts two people with the same first name', () => {
    expect(getTakenNameError('Emma Peeters', ['Emma'])).toBeUndefined();
  });

  it('accepts files without a name', () => {
    expect(getTakenNameError('', ['', 'Emma'])).toBeUndefined();
  });
});
