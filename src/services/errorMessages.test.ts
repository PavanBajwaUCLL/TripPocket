import { describe, expect, it } from 'vitest';
import {
  getDataErrorMessage,
  OFFLINE_MESSAGE,
  UNREACHABLE_MESSAGE,
} from './errorMessages';
import { FileError } from './fileError';

describe('getDataErrorMessage', () => {
  it('knows the difference between no internet and no answer', () => {
    expect(getDataErrorMessage(new Error('No network connection'))).toBe(OFFLINE_MESSAGE);
    expect(getDataErrorMessage({ message: 'TypeError: Failed to fetch' })).toBe(
      UNREACHABLE_MESSAGE,
    );
  });

  it('explains the errors of the database', () => {
    expect(getDataErrorMessage({ code: 'PGRST116', message: '0 rows' })).toContain(
      'no longer exists',
    );
  });

  it('shows the message of a file as it is', () => {
    expect(getDataErrorMessage(new FileError('Too big.'))).toBe('Too big.');
  });

  it.each([undefined, null, {}, 'oops', { code: 'unknown', message: 'relation x' }])(
    'never shows technical text for %s',
    (error) => expect(getDataErrorMessage(error)).toBe('That didn’t work. Please try again.'),
  );
});
