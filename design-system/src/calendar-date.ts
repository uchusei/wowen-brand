/** Calendar dates as "YYYY-MM-DD". They sort and compare as plain strings and carry no time zone. */
export type IsoDate = string;

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

function isoDate(year: number, month: number, day: number): IsoDate {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function parts(date: IsoDate) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month: month - 1, day };
}

export function currentDate(): IsoDate {
  const now = new Date();
  return isoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function dayOfMonth(date: IsoDate) {
  return parts(date).day;
}

export function startOfMonth(date: IsoDate) {
  const { year, month } = parts(date);
  return isoDate(year, month, 1);
}

export function endOfMonth(date: IsoDate) {
  const { year, month } = parts(date);
  return isoDate(year, month + 1, 0);
}

export function addDays(date: IsoDate, amount: number) {
  const { year, month, day } = parts(date);
  return isoDate(year, month, day + amount);
}

/** Keeps the day of the month where it exists: one month after January 31 is the last day of February. */
export function addMonths(date: IsoDate, amount: number) {
  const { year, month, day } = parts(date);
  const first = isoDate(year, month + amount, 1);
  return isoDate(year, month + amount, Math.min(day, dayOfMonth(endOfMonth(first))));
}

/** Weeks start on Monday. */
export function startOfWeek(date: IsoDate) {
  const { year, month, day } = parts(date);
  const weekday = (new Date(Date.UTC(year, month, day)).getUTCDay() + 6) % 7;
  return addDays(date, -weekday);
}

/** Six full weeks, so the calendar keeps its height from month to month. */
export function weeksOfMonth(month: IsoDate) {
  const first = startOfWeek(startOfMonth(month));
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day)));
}

export function formatMonth(date: IsoDate) {
  const { year, month } = parts(date);
  return `${monthNames[month]} ${year}`;
}

export function formatDate(date: IsoDate) {
  const { year, month, day } = parts(date);
  return `${monthNames[month]} ${day}, ${year}`;
}

export function formatShortDate(date: IsoDate) {
  const { year, month, day } = parts(date);
  return `${monthNames[month].slice(0, 3)} ${day}, ${year}`;
}
