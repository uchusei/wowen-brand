"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "./button.js";
import {
  addDays,
  addMonths,
  currentDate,
  dayOfMonth,
  formatDate,
  formatMonth,
  formatShortDate,
  startOfMonth,
  startOfWeek,
  weeksOfMonth,
  type IsoDate,
} from "./calendar-date.js";
import { ChevronLeft, ChevronRight } from "./icons/index.js";
import { classNames } from "./polymorphic.js";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export type DateRange = { start: IsoDate | null; end: IsoDate | null };

const emptyRange: DateRange = { start: null, end: null };

type SharedProps = {
  /** The first and last date that can be chosen, as YYYY-MM-DD. */
  min?: IsoDate;
  max?: IsoDate;
  size?: "small" | "medium";
  /** Hides the days of the previous and next month. */
  hideOutsideDays?: boolean;
};

export type CalendarProps = SharedProps & {
  /** The chosen date as YYYY-MM-DD. Leave it out to let the calendar keep the date itself. */
  value?: IsoDate | null;
  defaultValue?: IsoDate | null;
  onValueChange?: (date: IsoDate) => void;
};

export type RangeCalendarProps = SharedProps & {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  /** Ready-made ranges beside the calendar. */
  presets?: readonly { label: string; start: IsoDate; end: IsoDate }[];
};

const subscribeToNothing = () => () => undefined;

/** The visitor's date, or null on the server, where it is unknown. */
function useToday() {
  return useSyncExternalStore(subscribeToNothing, currentDate, () => null);
}

/** The value belongs to the parent when it is given, otherwise to the calendar. */
function useValue<T>(value: T | undefined, defaultValue: T, onValueChange?: (value: T) => void) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const change = (next: T) => {
    if (value === undefined) setOwnValue(next);
    onValueChange?.(next);
  };
  return [value === undefined ? ownValue : value, change] as const;
}

function keyboardTarget(key: string, shift: boolean, date: IsoDate) {
  switch (key) {
    case "ArrowLeft": return addDays(date, -1);
    case "ArrowRight": return addDays(date, 1);
    case "ArrowUp": return addDays(date, -7);
    case "ArrowDown": return addDays(date, 7);
    case "Home": return startOfWeek(date);
    case "End": return addDays(startOfWeek(date), 6);
    case "PageUp": return addMonths(date, shift ? -12 : -1);
    case "PageDown": return addMonths(date, shift ? 12 : 1);
    default: return null;
  }
}

function rangeAnnouncement({ start, end }: DateRange) {
  if (start && end) return `Selected range: ${formatDate(start)} to ${formatDate(end)}.`;
  if (start) return `Start date: ${formatDate(start)}. Select an end date.`;
  return "Select a start date.";
}

type MonthGridProps = SharedProps & {
  label: string;
  isRange?: boolean;
  isPending?: boolean;
  month: IsoDate;
  onMonthChange: (month: IsoDate) => void;
  onChoose: (date: IsoDate) => void;
  selection: DateRange;
  summary?: ReactNode;
  today: IsoDate;
};

function MonthGrid({ hideOutsideDays, isPending, isRange, label, max, min, month, onChoose, onMonthChange, selection, size = "medium", summary, today }: MonthGridProps) {
  const [focusedDate, setFocusedDate] = useState<IsoDate | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focusedDate}"]`)?.focus();
  }, [focusedDate, month]);

  const isDisabled = (date: IsoDate) => Boolean((min && date < min) || (max && date > max));
  const isInMonth = (date: IsoDate) => startOfMonth(date) === month;
  const weeks = weeksOfMonth(month);

  // Exactly one day is in the tab order. The arrow keys move between the others.
  const tabStop = [focusedDate, selection.start, today, ...weeks.flat()]
    .find((date) => date && isInMonth(date) && !isDisabled(date));

  const focusDate = (date: IsoDate) => {
    moveFocus.current = true;
    setFocusedDate(date);
    onMonthChange(startOfMonth(date));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const date = (event.target as HTMLElement).dataset.date;
    if (!date) return;
    const target = keyboardTarget(event.key, event.shiftKey, date);
    if (!target) return;
    event.preventDefault();
    if (min && target < min) focusDate(min);
    else if (max && target > max) focusDate(max);
    else focusDate(target);
  };

  return (
    <div
      className={classNames("calendar-card", isRange && "calendar-card-range", size === "small" && "calendar-card-small", isPending && "calendar-pending")}
      role="group"
      aria-label={label}
    >
      {summary}
      <div className="calendar-header">
        <h3 className={classNames("calendar-month-label", size === "small" ? "text-heading-16" : "text-heading-20")} aria-live="polite">{formatMonth(month)}</h3>
        <div className="calendar-navigation">
          <Button variant="secondary" iconOnly aria-label="Previous month" disabled={Boolean(min && min >= month)} onClick={() => onMonthChange(addMonths(month, -1))}><ChevronLeft /></Button>
          <Button variant="secondary" iconOnly aria-label="Next month" disabled={Boolean(max && max < addMonths(month, 1))} onClick={() => onMonthChange(addMonths(month, 1))}><ChevronRight /></Button>
        </div>
      </div>
      <div ref={grid} role="grid" aria-label={formatMonth(month)} onKeyDown={handleKeyDown}>
        <div className="calendar-weekdays" role="row">
          {weekdays.map((weekday) => (
            <span className="text-label-12 text-weight-semibold" role="columnheader" aria-label={weekday} key={weekday}>{weekday.slice(0, 2)}</span>
          ))}
        </div>
        {weeks.map((week) => (
          <div className="calendar-week" role="row" key={week[0]}>
            {week.map((date) => {
              const isOutside = !isInMonth(date);
              const isSelected = date === selection.start || date === selection.end;
              const isWithinRange = Boolean(selection.start && selection.end && date > selection.start && date < selection.end);
              if (hideOutsideDays && isOutside) return <div className="calendar-cell" role="gridcell" key={date} />;
              return (
                <div className="calendar-cell" role="gridcell" aria-selected={isSelected || isWithinRange} key={date}>
                  <button
                    type="button"
                    className={classNames(
                      "calendar-day",
                      "text-button-16",
                      isOutside && "calendar-day-outside",
                      isSelected && "calendar-day-selected",
                      isWithinRange && "calendar-day-in-range",
                      date === today && "calendar-day-today",
                    )}
                    aria-label={formatDate(date)}
                    aria-current={date === today ? "date" : undefined}
                    data-date={date}
                    disabled={isDisabled(date)}
                    tabIndex={date === tabStop ? 0 : -1}
                    onClick={() => {
                      onChoose(date);
                      focusDate(date);
                    }}
                  >{dayOfMonth(date)}</button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Any date works: six weeks are always shown, so every month has the same size. */
const pendingDate: IsoDate = "2000-01-01";
const doNothing = () => undefined;

function SingleDate({ defaultValue = null, onValueChange, today, value, ...props }: CalendarProps & { today: IsoDate }) {
  const [date, setDate] = useValue<IsoDate | null>(value, defaultValue, onValueChange as ((date: IsoDate | null) => void) | undefined);
  const [month, setMonth] = useState(() => startOfMonth(date ?? today));
  return (
    <MonthGrid {...props} label="Date picker" month={month} onMonthChange={setMonth} onChoose={setDate} selection={{ start: date, end: null }} today={today} />
  );
}

/** One date. Weeks start on Monday, and the arrow keys, Home, End, Page Up, and Page Down move between days. */
export function Calendar(props: CalendarProps) {
  const today = useToday();
  if (today) return <SingleDate {...props} today={today} />;
  return <MonthGrid size={props.size} label="Date picker" isPending month={pendingDate} onMonthChange={doNothing} onChoose={doNothing} selection={emptyRange} today={pendingDate} />;
}

function RangeSummary({ onClear, range }: { onClear: () => void; range: DateRange }) {
  return (
    <div className="calendar-range-summary">
      <div className="calendar-range-value">
        <span className="text-label-12 text-color-secondary">Start</span>
        <span className="calendar-range-date text-label-14" data-range-value="start">{range.start ? formatShortDate(range.start) : "Select date"}</span>
      </div>
      <div className="calendar-range-value">
        <span className="text-label-12 text-color-secondary">End</span>
        <span className="calendar-range-date text-label-14" data-range-value="end">{range.end ? formatShortDate(range.end) : "Select date"}</span>
      </div>
      <button className="calendar-range-clear text-button-12" type="button" onClick={onClear} disabled={!range.start}>Clear</button>
      <p className="visually-hidden" role="status">{rangeAnnouncement(range)}</p>
    </div>
  );
}

function WithPresets({ children, onChoose, presets, range }: { children: ReactNode; onChoose: (range: DateRange) => void; presets: RangeCalendarProps["presets"]; range: DateRange }) {
  if (!presets) return children;
  return (
    <div className="calendar-with-presets">
      <div className="calendar-presets" role="group" aria-label="Date presets">
        {presets.map(({ label, start, end }) => (
          <Button variant="tertiary" aria-pressed={range.start === start && range.end === end} key={label} onClick={() => onChoose({ start, end })}>{label}</Button>
        ))}
      </div>
      {children}
    </div>
  );
}

function DateRangePicker({ defaultValue = emptyRange, onValueChange, presets, today, value, ...props }: RangeCalendarProps & { today: IsoDate }) {
  const [range, setRange] = useValue(value, defaultValue, onValueChange);
  const [month, setMonth] = useState(() => startOfMonth(range.start ?? today));

  const chooseDate = (date: IsoDate) => {
    const { start, end } = range;
    if (!start || end) setRange({ start: date, end: null });
    else setRange(date < start ? { start: date, end: start } : { start, end: date });
  };

  return (
    <WithPresets
      presets={presets}
      range={range}
      onChoose={(preset) => {
        setRange(preset);
        if (preset.end) setMonth(startOfMonth(preset.end));
      }}
    >
      <MonthGrid
        {...props}
        label="Date range picker"
        isRange
        month={month}
        onMonthChange={setMonth}
        onChoose={chooseDate}
        selection={range}
        summary={<RangeSummary range={range} onClear={() => setRange(emptyRange)} />}
        today={today}
      />
    </WithPresets>
  );
}

/** A start date and an end date, chosen in either order. */
export function RangeCalendar(props: RangeCalendarProps) {
  const today = useToday();
  if (today) return <DateRangePicker {...props} today={today} />;
  return (
    <WithPresets presets={props.presets} range={emptyRange} onChoose={doNothing}>
      <MonthGrid size={props.size} label="Date range picker" isPending isRange month={pendingDate} onMonthChange={doNothing} onChoose={doNothing} selection={emptyRange} summary={<RangeSummary range={emptyRange} onClear={doNothing} />} today={pendingDate} />
    </WithPresets>
  );
}
