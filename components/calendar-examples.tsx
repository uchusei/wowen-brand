"use client";

import {
  addDays,
  Calendar,
  currentDate,
  endOfMonth,
  RangeCalendar,
  startOfMonth,
  startOfWeek,
  type IsoDate,
} from "@wowen/design-system";

/** An example date close to today that stays in the visible month and never hides the marker for today. */
function exampleDate(today: IsoDate) {
  const later = addDays(today, 3);
  return startOfMonth(later) === startOfMonth(today) ? later : addDays(today, -3);
}

export function DefaultCalendar() {
  return <Calendar defaultValue={exampleDate(currentDate())} />;
}

export function SmallCalendar() {
  return <Calendar size="small" defaultValue={exampleDate(currentDate())} />;
}

export function CompactCalendar() {
  return <Calendar size="small" hideOutsideDays defaultValue={exampleDate(currentDate())} />;
}

export function LimitedCalendar() {
  const today = currentDate();
  return <Calendar min={addDays(today, -7)} max={addDays(today, 14)} defaultValue={exampleDate(today)} />;
}

export function DefaultRangeCalendar() {
  const start = exampleDate(currentDate());
  return <RangeCalendar defaultValue={{ start, end: addDays(start, 4) }} />;
}

export function PresetCalendar() {
  const today = currentDate();
  const monday = startOfWeek(today);
  const presets = [
    { label: "This week", start: monday, end: addDays(monday, 6) },
    { label: "Next week", start: addDays(monday, 7), end: addDays(monday, 13) },
    { label: "This month", start: startOfMonth(today), end: endOfMonth(today) },
  ];
  return <RangeCalendar presets={presets} defaultValue={presets[0]} />;
}
