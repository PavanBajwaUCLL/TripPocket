import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { pickIndex } from './illustrations';

describe('pickIndex', () => {
  it('always picks the same drawing for a trip', () => {
    const id = randomUUID();
    expect(pickIndex(id, 4)).toBe(pickIndex(id, 4));
  });

  it('always picks a drawing that exists, and uses all of them', () => {
    const picked = Array.from({ length: 500 }, () => pickIndex(randomUUID(), 4));
    expect([...new Set(picked)].sort()).toEqual([0, 1, 2, 3]);
  });
});
