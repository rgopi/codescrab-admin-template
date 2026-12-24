import type { StatusTone } from '@/utilities/tones';

export interface Resource {
  id: string;
  name: string;
  /** Second line, such as a room type or a speciality. */
  detail?: string;
  /** Rows with the same group are listed under one heading. */
  group?: string;
}
export interface ScheduleItem {
  id: string;
  resourceId: string;
  title: string;
  start: Date;
  /** End time; not part of the booking, so another one can start then. */
  end: Date;
  tone?: StatusTone;
  detail?: string;
  /** Can't be moved. */
  locked?: boolean;
}

/** Items that use the same resource at the same time. */
export const conflictsWith = (items: ScheduleItem[], item: ScheduleItem) => items.filter((i) => i.id !== item.id && i.resourceId === item.resourceId && i.start < item.end && item.start < i.end);

const MINUTE = 60_000;
export interface TimeScale {
  /** Start of the first column. */
  from: Date;
  columns: Date[];
  /** Part of the width, 0 to 1, for a moment in time. */
  at: (d: Date) => number;
  /** Moves a time by a number of steps. Whole days keep the clock time, also when clocks change. */
  shift: (d: Date, steps: number) => Date;
  /** Steps across the whole width. */
  steps: number;
}

const day = (d: Date, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** One day, by the hour. */
export function hourScale(date: Date, [open, close]: [number, number], stepMinutes: number): TimeScale {
  const from = new Date(date.getFullYear(), date.getMonth(), date.getDate(), open);
  const minutes = (close - open) * 60;
  return {
    from,
    columns: Array.from({ length: close - open }, (_, i) => new Date(+from + i * 60 * MINUTE)),
    at: (d) => (+d - +from) / MINUTE / minutes,
    shift: (d, steps) => new Date(+d + steps * stepMinutes * MINUTE),
    steps: minutes / stepMinutes,
  };
}
/** Several days, one column for each. */
export function dayScale(date: Date, days: number): TimeScale {
  const from = day(date);
  return {
    from,
    columns: Array.from({ length: days }, (_, i) => day(from, i)),
    at: (d) => {
      const whole = Math.round((+day(d) - +from) / 86_400_000);
      return (whole + (d.getHours() * 60 + d.getMinutes()) / 1440) / days;
    },
    shift: (d, steps) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + steps, d.getHours(), d.getMinutes()),
    steps: days,
  };
}
