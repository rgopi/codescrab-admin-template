/** Invented bus trips. Every trip has a seat plan from the shared seat plugin. */
import { createPlan, paint, paintRow, sampleTaken, type SeatPlan, type SeatType } from '@/plugins/seats/seats';
import { createStore, readArray } from '@/utilities/store';

export const CITIES = ['Chennai', 'Coimbatore', 'Madurai', 'Bengaluru', 'Kochi', 'Hyderabad'] as const;
export const MAX_PASSENGERS = 6;
export interface Trip { id: string; operator: string; kind: 'Seats' | 'Sleeper'; ac: boolean; departs: string; minutes: number; price: number; extras: string[]; plan: SeatPlan }

const types = (price: number, sleeper: boolean): SeatType[] => [
  { id: 'seat', label: sleeper ? 'Berth' : 'Seat', price, kind: 'seat', tone: 1 },
  { id: 'front', label: sleeper ? 'Single berth' : 'Extra legroom', price: Math.round((price * 1.15) / 10) * 10, kind: 'seat', tone: 2 },
  { id: 'accessible', label: 'Accessible', price, kind: 'accessible', tone: 4 },
  { id: 'crew', label: 'Crew', price: 0, kind: 'blocked', tone: 5 },
];
/** Two seats on both sides of the aisle, or one berth and two berths in a sleeper. */
export function busPlan(id: string, sleeper: boolean, price: number): SeatPlan {
  const p = sleeper ? createPlan(id, 'Sleeper', 10, 4, [1], types(price, true), 'driver') : createPlan(id, 'Seats', 11, 5, [2], types(price, false), 'driver');
  if (sleeper) return p.rows.reduce((next, _, r) => paint(next, r, 0, 'front'), p);
  return paint(paint(paintRow(p, 0, 'front'), 1, 0, 'accessible'), 10, 4, 'crew');
}
const TEMPLATES = [
  ['Sample Travels', 'Seats', true, '06:15', 1], ['Blue Road Lines', 'Seats', false, '09:40', 0.7], ['Sample Travels', 'Sleeper', true, '21:30', 1.5], ['Night Star', 'Sleeper', true, '22:45', 1.7], ['Example Express', 'Seats', true, '14:20', 1.1],
] as const;
const EXTRAS = [['Water', 'Charging'], ['Charging'], ['Blanket', 'Charging', 'Reading light'], ['Blanket', 'Water', 'Toilet'], ['Water', 'Wi-Fi']];
const POSITION: Record<string, [number, number]> = { Chennai: [500, 420], Coimbatore: [120, 160], Madurai: [230, 60], Bengaluru: [210, 410], Kochi: [40, 60], Hyderabad: [330, 900] };
/** Rough road distance in kilometres between two sample cities. */
export const distance = (a: string, b: string) => { const p = POSITION[a]; const q = POSITION[b]; return p && q ? Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * 1.25) : 0; };
/** Trips for a search. There are none when the places are equal or unknown. */
export function findTrips(from: string, to: string): Trip[] {
  const km = distance(from, to);
  if (!km) return [];
  return TEMPLATES.map(([operator, kind, ac, departs, factor], i) => {
    const price = Math.round((km * 1.5 * factor + 120) / 10) * 10;
    const id = `${from}-${to}-${i + 1}`;
    return { id, operator, kind, ac, departs, minutes: Math.round((km / 55) * 12) * 5 + (kind === 'Sleeper' ? 30 : 0), price, extras: EXTRAS[i]!, plan: busPlan(id, kind === 'Sleeper', price) };
  });
}
export const arrival = (t: Pick<Trip, 'departs' | 'minutes'>) => { const [h, m] = t.departs.split(':').map(Number); const all = h! * 60 + m! + t.minutes; return { time: `${String(Math.floor(all / 60) % 24).padStart(2, '0')}:${String(all % 60).padStart(2, '0')}`, nextDay: all >= 1440 }; };
export const duration = (minutes: number) => `${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ''}`.trim();

export interface Passenger { name: string; age: string; seat: string }
export interface BusBooking { id: string; trip: string; reference: string; route: string; when: string; passengers: Passenger[]; email: string; phone: string; total: number }
export const busBookings = createStore<BusBooking[]>([], { key: 'codescrab:bus-bookings', read: readArray<BusBooking>((b) => typeof b.id === 'string' && typeof b.trip === 'string' && Array.isArray(b.passengers)) });
export const tripKey = (t: Trip, date: string) => `${t.id}|${date}`;
export const takenOn = (t: Trip, date: string, list: BusBooking[]) => [...new Set([...sampleTaken(t.plan, tripKey(t, date), 0.35), ...list.filter((b) => b.trip === tripKey(t, date)).flatMap((b) => b.passengers.map((p) => p.seat))])];
export const passengerErrors = (p: Omit<Passenger, 'seat'>) => ({ name: p.name.trim() ? undefined : 'Enter the name.', age: /^\d{1,3}$/.test(p.age.trim()) && Number(p.age) <= 120 ? undefined : 'Enter an age from 0 to 120.' });
