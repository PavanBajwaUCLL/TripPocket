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
