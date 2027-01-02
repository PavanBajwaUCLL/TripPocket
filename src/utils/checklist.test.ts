import { describe, expect, it } from 'vitest';
import type { ChecklistItem } from '../types';
import {
  compareChecklistItems,
  countDone,
  getChecklistSummary,
  getItemNameError,
  SUGGESTED_ITEMS,
} from './checklist';

const passport: ChecklistItem = { id: 'a', name: 'Passport', isDone: true, position: 1 };
const phone: ChecklistItem = { id: 'b', name: 'Phone', isDone: false, position: 2 };
const wallet: ChecklistItem = { id: 'c', name: 'Wallet', isDone: true, position: 10 };

describe('the checklist', () => {
  it('keeps the order in which items were added, also when they are done', () => {
    expect([wallet, phone, passport].sort(compareChecklistItems)).toEqual([
      passport,
      phone,
      wallet,
    ]);
  });

  it('counts what is done', () => {
    expect(countDone([passport, phone, wallet])).toBe(2);
    expect(getChecklistSummary([passport, phone, wallet])).toBe(
      'Before you leave · 2 of 3 done',
    );
    expect(getChecklistSummary([])).toBe('Before you leave');
  });
});

describe('getItemNameError', () => {
  it.each(['', '   '])('refuses the empty name "%s"', (name) => {
    expect(getItemNameError(name, [])).toBe('Give this item a name.');
  });

  it.each(['Phone', 'phone', ' PHONE '])('refuses "%s" when it is on the list', (name) => {
    expect(getItemNameError(name, ['Passport', 'Phone'])).toBe(
      'This is on your list already.',
    );
  });

  it('accepts a new name', () => {
    expect(getItemNameError('Phone charger', ['Phone'])).toBeUndefined();
  });

  it('accepts every suggestion', () => {
    SUGGESTED_ITEMS.forEach((name) => {
      const others = SUGGESTED_ITEMS.filter((other) => other !== name);
      expect(getItemNameError(name, others)).toBeUndefined();
    });
  });
});
