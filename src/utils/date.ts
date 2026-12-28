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
  return `Your trip is ${formatDateRange(trip.startDate, trip.endDate)}.`;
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
