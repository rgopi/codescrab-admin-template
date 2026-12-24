/** Halls, films and bookings of a sample cinema. Films are invented. */
import { createPlan, HALL_TYPES, paint, paintRow, parsePlan, renumber, sampleTaken, type SeatPlan } from '@/plugins/seats/seats';
import { createStore, newId, readArray } from '@/utilities/store';

const sampleHall = (id: string, name: string, rows: number, columns: number, aisles: number[], recliners: boolean): SeatPlan => {
  let p = createPlan(id, name, rows, columns, aisles);
  for (let r = rows - 4; r < rows; r++) p = paintRow(p, r, recliners && r === rows - 1 ? 'recliner' : 'premium');
  p = paint(paint(p, 0, 0, 'accessible'), 0, 1, 'accessible');
  return renumber(paint(p, 1, columns - 1, 'blocked'));
};
const SAMPLE = [sampleHall('hall-1', 'Hall 1', 9, 14, [4, 9], true), sampleHall('hall-2', 'Hall 2, small', 6, 10, [5], false)];

export const halls = createStore<SeatPlan[]>(SAMPLE, {
  key: 'codescrab:cinema-halls',
  read: (v) => {
    if (!Array.isArray(v)) return undefined;
    const ok = v.flatMap((x) => { try { return [parsePlan(x)]; } catch { return []; } });
    return ok.length ? ok : undefined;
  },
});
export const saveHall = (p: SeatPlan) => halls.set((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [...l, p]));
export const newHall = () => createPlan(newId('hall'), 'New hall', 8, 12, [6], HALL_TYPES);

export interface Film { id: string; title: string; kind: string; minutes: number; language: string; summary: string; image: string }
export const FILMS: Film[] = [
  { id: 'monsoon', title: 'Monsoon Letters', kind: 'Drama', minutes: 128, language: 'Tamil', summary: 'A postman finds thirty letters that were never delivered.', image: 'sea-dusk' },
  { id: 'signal', title: 'The Last Signal', kind: 'Science fiction', minutes: 112, language: 'English', summary: 'A radio station keeps talking after everyone has left.', image: 'city-night' },
  { id: 'hill', title: 'Race to the Hill', kind: 'Family', minutes: 96, language: 'Hindi', summary: 'Four friends, one old bicycle and a very steep road.', image: 'hills-green' },
];
export const TIMES = ['10:30 am', '2:15 pm', '6:00 pm', '9:30 pm'] as const;
/** The first hall shows the first two times of each day, the second hall the others, and so on. */
export const hallFor = (list: SeatPlan[], film: string, time: string) => list[(FILMS.findIndex((f) => f.id === film) + TIMES.findIndex((t) => t === time)) % list.length]!;

export interface CinemaBooking { id: string; show: string; reference: string; film: string; hall: string; when: string; seats: string[]; name: string; email: string; total: number }
export const cinemaBookings = createStore<CinemaBooking[]>([], { key: 'codescrab:cinema-bookings', read: readArray<CinemaBooking>((b) => typeof b.id === 'string' && typeof b.show === 'string' && Array.isArray(b.seats)) });
export const showKey = (film: string, date: string, time: string, hall: string) => [film, date, time, hall].join('|');
/** Sample seats plus the seats booked in this browser. */
export const takenFor = (hall: SeatPlan, show: string, list: CinemaBooking[]) => [...new Set([...sampleTaken(hall, show), ...list.filter((b) => b.show === show).flatMap((b) => b.seats)])];
/** Made-up reference for demo bookings. */
export const demoReference = (prefix = 'DEMO') => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '7')}`;
export const MAX_SEATS = 8;
