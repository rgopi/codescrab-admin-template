import type { ScheduleItem } from '@/plugins/scheduler/schedule';

const at = (d: Date, minutes: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, minutes);

/** Free starting times on a day for one resource. Past times are left out. */
export function freeSlots(items: Pick<ScheduleItem, 'resourceId' | 'start' | 'end'>[], resourceId: string, date: Date, minutes: number, [open, close]: [number, number], now = new Date(), step = 30): Date[] {
  const taken = items.filter((i) => i.resourceId === resourceId);
  const out: Date[] = [];
  for (let m = open * 60; m + minutes <= close * 60; m += step) {
    const start = at(date, m);
    const end = at(date, m + minutes);
    if (start > now && !taken.some((i) => i.start < end && start < i.end)) out.push(start);
  }
  return out;
}
/** Rooms with no guest between two dates. The leaving day of one guest can be the arrival day of the next. */
export const freeRooms = <T extends { id: string }>(rooms: T[], items: Pick<ScheduleItem, 'resourceId' | 'start' | 'end'>[], from: Date, to: Date) =>
  rooms.filter((r) => !items.some((i) => i.resourceId === r.id && i.start < to && from < i.end));
export const nights = (from: Date, to: Date) => Math.max(0, Math.round((+new Date(to.getFullYear(), to.getMonth(), to.getDate()) - +new Date(from.getFullYear(), from.getMonth(), from.getDate())) / 86_400_000));
