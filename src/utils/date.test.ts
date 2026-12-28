import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  formatDate,
  formatDateRange,
  formatFullDate,
  formatMonth,
  formatShortDate,
  fromTimestamp,
  getMonthDays,
  getTripDateError,
  getWeekday,
  parseDate,
  shiftMonth,
  toDateString,
  toTimestamp,
  toTimeString,
} from './date';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 5, 15, 12));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('dates', () => {
  it('uses the local day, also late in the evening', () => {
    expect(toDateString(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });

  it('reads back the date it wrote', () => {
    expect(toDateString(parseDate('2028-02-29'))).toBe('2028-02-29');
  });
});

describe('times', () => {
  it('writes two digits', () => {
    expect(toTimeString(new Date(2027, 0, 1, 7, 5))).toBe('07:05');
  });
});

describe('timestamps', () => {
  it('stores the local time of the airport without a time zone', () => {
    expect(toTimestamp('2027-01-16', '23:40')).toBe('2027-01-16T23:40:00');
  });

  it('does not shift the time when the phone is in another time zone', () => {
    expect(fromTimestamp('2027-01-16T23:40:00')).toEqual({
      date: '2027-01-16',
      time: '23:40',
    });
  });
});

describe('formatDate', () => {
  it('leaves out the current year', () => {
    expect(formatDate('2027-04-14')).toBe('14 April');
  });

  it('shows another year', () => {
    expect(formatDate('2028-04-14')).toBe('14 April 2028');
  });
});

describe('formatDateRange', () => {
  it.each([
    ['2027-09-02', '2027-09-09', '2 – 9 September'],
    ['2027-04-28', '2027-05-03', '28 April – 3 May'],
    ['2027-09-02', '2027-09-02', '2 September'],
    ['2027-12-28', '2028-01-04', '28 December – 4 January 2028'],
  ])('from %s to %s', (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected);
  });
});

describe('getTripDateError', () => {
  const trip = { startDate: '2030-04-14', endDate: '2030-04-28' };

  it.each([undefined, '2030-04-14', '2030-04-28'])('accepts %s', (date) => {
    expect(getTripDateError(date, trip)).toBeUndefined();
  });

  it.each(['2030-04-13', '2030-04-29'])('refuses %s', (date) => {
    expect(getTripDateError(date, trip)).toBe('Pick a date in your trip: 14 – 28 April 2030.');
  });
});

describe('days on the timeline', () => {
  it('knows the weekday and a short date', () => {
    expect(getWeekday('2027-04-15')).toBe('Thursday');
    expect(getWeekday('2027-04-18')).toBe('Sunday');
    expect(formatShortDate('2027-04-05')).toBe('5 Apr');
  });
});

describe('formatFullDate', () => {
  it('always shows the year, also when it is this year', () => {
    expect(formatFullDate('2027-04-15')).toBe('15 Apr 2027');
    expect(formatFullDate('2028-01-02')).toBe('2 Jan 2028');
  });
});

describe('calendar months', () => {
  it('starts on the right weekday and has the right number of days', () => {
    // 1 February 2028 is a Tuesday, in a leap year.
    const february = getMonthDays('2028-02');
    expect(february.slice(0, 2)).toEqual([null, '2028-02-01']);
    expect(february.at(-1)).toBe('2028-02-29');
    // 1 August 2027 is a Sunday, the last day of the week.
    expect(getMonthDays('2027-08').slice(5, 8)).toEqual([null, '2027-08-01', '2027-08-02']);
    // 1 March 2027 is a Monday.
    expect(getMonthDays('2027-03')[0]).toBe('2027-03-01');
  });

  it('goes to another month, also in another year', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    expect(formatMonth('2027-01')).toBe('January 2027');
  });
});
