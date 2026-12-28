const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Uses the local day, because toISOString() can shift a date to the day before. */
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toTimeString(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  return `${hours}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Today at the given HH:MM. */
export function parseTime(value: string): Date {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

/**
 * A ticket shows the local time of the airport or city, so it is stored without
 * a time zone and never shifts when the phone is somewhere else.
 */
export function toTimestamp(date: string, time: string): string {
  return `${date}T${time}:00`;
}

export function fromTimestamp(timestamp: string): { date: string; time: string } {
  return { date: timestamp.slice(0, 10), time: timestamp.slice(11, 16) };
}

/** "14 April", or "14 April 2027" when it is not this year. */
export function formatDate(value: string): string {
  const date = parseDate(value);
  const label = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === new Date().getFullYear()
    ? label
    : `${label} ${date.getFullYear()}`;
}

/** "2 – 9 September" within one month, otherwise "28 April – 3 May". */
export function formatDateRange(start: string, end: string): string {
  if (start === end) return formatDate(start);
  const isSameMonth = start.slice(0, 7) === end.slice(0, 7);
  const first = isSameMonth ? parseDate(start).getDate() : formatDate(start);
  return `${first} – ${formatDate(end)}`;
}

/** "15 April · 15:00", or only the date when the time is not known. */
export function formatMoment(date: string, time: string | null): string {
  return time === null ? formatDate(date) : `${formatDate(date)} · ${time}`;
}

/** What is wrong with a date outside the trip. A date that is not chosen yet is fine. */
export function getTripDateError(
  date: string | undefined,
  trip: { startDate: string; endDate: string },
): string | undefined {
  if (date === undefined || (date >= trip.startDate && date <= trip.endDate)) {
    return undefined;
  }
  return `Pick a date in your trip: ${formatDateRange(trip.startDate, trip.endDate)}.`;
}

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** "Thursday" */
export function getWeekday(value: string): string {
  return WEEKDAYS[parseDate(value).getDay()];
}

/** "15 Apr" */
export function formatShortDate(value: string): string {
  const date = parseDate(value);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
}

/** "Jan", "Feb" and so on. */
export const MONTH_NAMES = MONTHS.map((name) => name.slice(0, 3));

/** Monday first. */
export const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** "December 2026" for the month 2026-12 */
export function formatMonth(month: string): string {
  const date = parseDate(`${month}-01`);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** The month that is `count` months later, or earlier when it is negative. */
export function shiftMonth(month: string, count: number): string {
  const date = parseDate(`${month}-01`);
  date.setMonth(date.getMonth() + count);
  return toDateString(date).slice(0, 7);
}

/** Every day of a month, after a null for each weekday before the first one. */
export function getMonthDays(month: string): (string | null)[] {
  const first = parseDate(`${month}-01`);
  const daysBefore = (first.getDay() + 6) % 7;
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return [
    ...Array.from({ length: daysBefore }, () => null),
    ...Array.from(
      { length: count },
      (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`,
    ),
  ];
}
