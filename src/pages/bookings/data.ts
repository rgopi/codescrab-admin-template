/** One set of pages for three kinds of business. Bookings made on the public page show in the calendar and the list. */
import type { Resource, ScheduleItem } from '@/plugins/scheduler/schedule';
import { createStore } from '@/utilities/store';
import type { StatusTone, Tone } from '@/utilities/tones';
import { PHONE } from '../business/data';

export type BusinessId = 'hotel' | 'clinic' | 'salon';
export interface Service {
  id: string;
  name: string;
  /** Minutes; not used by the hotel. */
  minutes: number;
  price: number;
  /** Resources that offer it. */
  by: string[];
}
export interface Business {
  id: BusinessId;
  name: string;
  icon: string;
  resourceLabel: string;
  hours: [number, number];
  resources: Resource[];
  services: Service[];
}
export const BUSINESSES: Business[] = [
  {
    id: 'hotel', name: 'Hotel', icon: 'hotel', resourceLabel: 'Room', hours: [0, 24],
    resources: [['101', 'Standard'], ['102', 'Standard'], ['103', 'Standard'], ['201', 'Deluxe'], ['202', 'Deluxe'], ['301', 'Suite']].map(([n, kind]) => ({ id: `room-${n}`, name: `Room ${n}`, detail: kind, group: `${kind} rooms` })),
    services: [
      { id: 'standard', name: 'Standard room', minutes: 0, price: 2400, by: ['room-101', 'room-102', 'room-103'] },
      { id: 'deluxe', name: 'Deluxe room', minutes: 0, price: 3800, by: ['room-201', 'room-202'] },
      { id: 'suite', name: 'Suite', minutes: 0, price: 6500, by: ['room-301'] },
    ],
  },
  {
    id: 'clinic', name: 'Clinic', icon: 'stethoscope', resourceLabel: 'Doctor', hours: [9, 18],
    resources: [{ id: 'dr-iyer', name: 'Dr. Kavitha Iyer', detail: 'General physician' }, { id: 'dr-shah', name: 'Dr. Nirav Shah', detail: 'Dentist' }, { id: 'dr-paul', name: 'Dr. Anu Paul', detail: 'Skin specialist' }],
    services: [
      { id: 'visit', name: 'General visit', minutes: 30, price: 500, by: ['dr-iyer'] },
      { id: 'dental', name: 'Dental check-up', minutes: 30, price: 700, by: ['dr-shah'] },
      { id: 'cleaning', name: 'Teeth cleaning', minutes: 60, price: 1500, by: ['dr-shah'] },
      { id: 'skin', name: 'Skin consultation', minutes: 30, price: 900, by: ['dr-paul'] },
    ],
  },
  {
    id: 'salon', name: 'Salon', icon: 'scissors', resourceLabel: 'Stylist', hours: [10, 20],
    resources: [{ id: 'st-rina', name: 'Rina', detail: 'Hair' }, { id: 'st-joel', name: 'Joel', detail: 'Hair and beard' }, { id: 'st-mala', name: 'Mala', detail: 'Skin and nails' }],
    services: [
      { id: 'cut', name: 'Haircut', minutes: 30, price: 450, by: ['st-rina', 'st-joel'] },
      { id: 'colour', name: 'Hair colour', minutes: 90, price: 2200, by: ['st-rina'] },
      { id: 'beard', name: 'Beard trim', minutes: 30, price: 250, by: ['st-joel'] },
      { id: 'facial', name: 'Facial', minutes: 60, price: 1200, by: ['st-mala'] },
    ],
  },
];
export const businessById = (id: string) => BUSINESSES.find((b) => b.id === id) ?? BUSINESSES[0]!;

export const BOOKING_STATUS = ['Waiting', 'Confirmed', 'Arrived', 'Finished', 'Cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUS)[number];
export const STATUS_TONE: Record<BookingStatus, Tone & StatusTone> = { Waiting: 'warning', Confirmed: 'primary', Arrived: 'info', Finished: 'success', Cancelled: 'danger' };

export interface Booking {
  id: string;
  number: string;
  business: BusinessId;
  resourceId: string;
  serviceId: string;
  customer: string;
  phone: string;
  start: Date;
  end: Date;
  price: number;
  status: BookingStatus;
  source: 'Front desk' | 'Online';
  notes?: string;
}

const now = new Date();
export const dateAt = (days: number, hour = 0, minute = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour, minute);
const S: [BusinessId, string, string, string, Date, Date, BookingStatus][] = [
  ['hotel', 'room-101', 'standard', 'Asha Rao', dateAt(-1), dateAt(2), 'Arrived'], ['hotel', 'room-102', 'standard', 'Naveen Kumar', dateAt(1), dateAt(4), 'Confirmed'], ['hotel', 'room-201', 'deluxe', 'Fatima Sheikh', dateAt(0), dateAt(5), 'Confirmed'],
  ['hotel', 'room-202', 'deluxe', 'George Mathew', dateAt(3), dateAt(6), 'Waiting'], ['hotel', 'room-301', 'suite', 'Leela Prasad', dateAt(6), dateAt(9), 'Confirmed'], ['hotel', 'room-103', 'standard', 'Yash Thakur', dateAt(-4), dateAt(-1), 'Finished'],
  ['clinic', 'dr-iyer', 'visit', 'Suresh Babu', dateAt(0, 9, 30), dateAt(0, 10), 'Finished'], ['clinic', 'dr-iyer', 'visit', 'Anita Dsouza', dateAt(0, 11), dateAt(0, 11, 30), 'Arrived'], ['clinic', 'dr-shah', 'cleaning', 'Vivek Anand', dateAt(0, 14), dateAt(0, 15), 'Confirmed'],
  ['clinic', 'dr-paul', 'skin', 'Geeta Mishra', dateAt(0, 16), dateAt(0, 16, 30), 'Waiting'], ['clinic', 'dr-shah', 'dental', 'Omar Farooq', dateAt(1, 10), dateAt(1, 10, 30), 'Confirmed'],
  ['salon', 'st-rina', 'colour', 'Padma Lakshman', dateAt(0, 11), dateAt(0, 12, 30), 'Arrived'], ['salon', 'st-joel', 'cut', 'Tarun Bose', dateAt(0, 13), dateAt(0, 13, 30), 'Confirmed'], ['salon', 'st-mala', 'facial', 'Rekha Nair', dateAt(0, 17), dateAt(0, 18), 'Waiting'],
  ['salon', 'st-joel', 'beard', 'Mohan Das', dateAt(1, 12), dateAt(1, 12, 30), 'Cancelled'],
];
export const serviceOf = (b: Pick<Booking, 'business' | 'serviceId'>) => businessById(b.business).services.find((s) => s.id === b.serviceId)!;
export const priceOf = (business: BusinessId, serviceId: string, count: number) => serviceOf({ business, serviceId }).price * (business === 'hotel' ? Math.max(1, count) : 1);

export const bookings = createStore<Booking[]>(
  S.map(([business, resourceId, serviceId, customer, start, end, status], i) => ({
    id: `b${i + 1}`, number: `BK-${2001 + i}`, business, resourceId, serviceId, customer, phone: PHONE, start, end, status, source: i % 3 ? 'Front desk' : 'Online', price: priceOf(business, serviceId, Math.round((+end - +start) / 86_400_000)),
  })),
);
export const nextNumber = () => `BK-${1 + Math.max(2000, ...bookings.get().map((b) => Number(b.number.slice(3))))}`;
/** Cancelled bookings leave their time free. */
export const active = (all: Booking[]) => all.filter((b) => b.status !== 'Cancelled');
export const toItem = (b: Booking): ScheduleItem => ({ id: b.id, resourceId: b.resourceId, title: b.customer, detail: serviceOf(b).name, start: b.start, end: b.end, tone: STATUS_TONE[b.status], locked: b.status === 'Finished' });
export const when = (b: Pick<Booking, 'business' | 'start' | 'end'>) => {
  const d = (x: Date) => x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const t = (x: Date) => x.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  return b.business === 'hotel' ? `${d(b.start)} to ${d(b.end)}` : `${d(b.start)}, ${t(b.start)} to ${t(b.end)}`;
};
