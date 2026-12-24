/** Sample data for the hospital pages. Patients are shared by the appointments, the beds and the prescriptions. */
import type { Resource, ScheduleItem } from '@/plugins/scheduler/schedule';
import { createStore } from '@/utilities/store';
import type { Tone } from '@/utilities/tones';
import { day, isoDate, PHONE } from '../business/data';

export const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export interface Patient {
  id: string;
  number: string;
  name: string;
  age: number;
  gender: string;
  blood: string;
  phone: string;
  city: string;
  allergies: string;
  condition: string;
  lastVisit: string;
}
const P: [string, number, string, string, string][] = [
  ['Asha Rao', 34, 'Female', 'Migraine', 'Penicillin'], ['Naveen Kumar', 52, 'Male', 'High blood pressure', ''], ['Fatima Sheikh', 41, 'Female', 'Asthma', 'Dust'], ['George Mathew', 67, 'Male', 'Diabetes', 'Sulfa medicines'], ['Leela Prasad', 29, 'Female', 'Pregnancy', ''],
  ['Suresh Babu', 58, 'Male', 'Heart check', 'Aspirin'], ['Anita Dsouza', 45, 'Female', 'Thyroid', ''], ['Vivek Anand', 23, 'Male', 'Sports injury', ''], ['Geeta Mishra', 71, 'Female', 'Arthritis', 'Ibuprofen'], ['Omar Farooq', 38, 'Male', 'Fever', ''],
  ['Padma Lakshman', 62, 'Female', 'Cataract', ''], ['Yash Thakur', 9, 'Male', 'Tonsillitis', 'Peanuts'], ['Rekha Nair', 50, 'Female', 'Back pain', ''], ['Tarun Bose', 33, 'Male', 'Kidney stone', ''],
];
export const patients = createStore<Patient[]>(P.map(([name, age, gender, condition, allergies], i) => ({ id: `pt${i + 1}`, number: `UH-${5001 + i}`, name, age, gender, condition, allergies, blood: BLOOD[(i * 3) % BLOOD.length]!, phone: PHONE, city: ['Bengaluru', 'Chennai', 'Kochi', 'Mysuru'][i % 4]!, lastVisit: isoDate(day(-i * 4)) })));
export const patientLabel = (p: Pick<Patient, 'name' | 'number'>) => `${p.name}, ${p.number}`;

export const DOCTORS: Resource[] = [
  { id: 'd1', name: 'Dr. Kavitha Iyer', detail: 'General medicine', group: 'Medicine' },
  { id: 'd2', name: 'Dr. Sameer Khan', detail: 'Heart', group: 'Medicine' },
  { id: 'd3', name: 'Dr. Anu Paul', detail: 'Skin', group: 'Medicine' },
  { id: 'd4', name: 'Dr. Nirav Shah', detail: 'Bones and joints', group: 'Surgery' },
  { id: 'd5', name: 'Dr. Meena Das', detail: 'Children', group: 'Women and children' },
  { id: 'd6', name: 'Dr. Rosy Thomas', detail: 'Women', group: 'Women and children' },
];
export type VisitStatus = 'Booked' | 'Arrived' | 'With the doctor' | 'Finished' | 'Cancelled';
export const VISIT_TONE = { Booked: 'primary', Arrived: 'warning', 'With the doctor': 'info', Finished: 'success', Cancelled: 'danger' } as const;
export interface Visit {
  id: string;
  patientId: string;
  doctorId: string;
  start: Date;
  end: Date;
  reason: string;
  status: VisitStatus;
}
const at = (h: number, m = 0, d = 0) => { const x = day(d); return new Date(x.getFullYear(), x.getMonth(), x.getDate(), h, m); };
const V: [number, string, number, number, number, string, VisitStatus][] = [
  [0, 'd1', 9, 0, 30, 'Headache for a week', 'Finished'], [9, 'd1', 9, 30, 30, 'Fever', 'With the doctor'], [6, 'd1', 10, 30, 30, 'Test results', 'Arrived'], [5, 'd2', 10, 0, 60, 'ECG and check-up', 'Arrived'], [1, 'd2', 11, 30, 30, 'Blood pressure', 'Booked'],
  [2, 'd3', 14, 0, 30, 'Skin rash', 'Booked'], [7, 'd4', 9, 30, 60, 'Knee pain', 'With the doctor'], [12, 'd4', 12, 0, 30, 'Back pain', 'Booked'], [11, 'd5', 10, 0, 30, 'Sore throat', 'Finished'], [4, 'd6', 11, 0, 60, 'Monthly check-up', 'Booked'],
];
export const visits = createStore<Visit[]>(V.map(([p, doctorId, h, m, len, reason, status], i) => ({ id: `v${i + 1}`, patientId: `pt${p + 1}`, doctorId, start: at(h, m), end: new Date(+at(h, m) + len * 60_000), reason, status })));
export const visitItem = (v: Visit, all: Patient[]): ScheduleItem => ({ id: v.id, resourceId: v.doctorId, title: all.find((p) => p.id === v.patientId)?.name ?? 'Removed patient', detail: v.reason, start: v.start, end: v.end, tone: VISIT_TONE[v.status], locked: v.status === 'Finished' });

/* ------------------------------------------------------------------- beds */
export type BedState = 'Free' | 'In use' | 'Cleaning' | 'Out of service';
export const BED_TONE: Record<BedState, Tone> = { Free: 'success', 'In use': 'primary', Cleaning: 'warning', 'Out of service': 'secondary' };
export interface Bed {
  id: string;
  ward: string;
  name: string;
  state: BedState;
  patientId?: string;
  since?: string;
  doctorId?: string;
}
export const WARDS: [name: string, beds: number, rate: number][] = [['General ward', 12, 1200], ['Private rooms', 6, 4500], ['Intensive care', 6, 9500], ['Children', 6, 2200]];
export const rateOf = (ward: string) => WARDS.find(([n]) => n === ward)?.[2] ?? 0;
export const beds = createStore<Bed[]>(
  (() => {
    const inBed: Record<string, [string, number, string]> = { G2: ['pt4', -3, 'd1'], G5: ['pt9', -6, 'd4'], G8: ['pt13', -1, 'd4'], P1: ['pt11', -2, 'd1'], P4: ['pt5', 0, 'd6'], I2: ['pt6', -1, 'd2'], C3: ['pt12', -1, 'd5'] };
    return WARDS.flatMap(([ward, n]) =>
      Array.from({ length: n }, (_, i): Bed => {
        const name = `${ward[0]}${i + 1}`;
        const who = inBed[name];
        return { id: name, ward, name, ...(who ? { state: 'In use' as const, patientId: who[0], since: isoDate(day(who[1])), doctorId: who[2] } : { state: name === 'G11' || name === 'I5' ? 'Cleaning' as const : name === 'P6' ? 'Out of service' as const : 'Free' as const }) };
      }),
    );
  })(),
);

/* ---------------------------------------------------------- prescriptions */
export const MEDICINES = ['Paracetamol 500 mg', 'Amoxicillin 500 mg', 'Cetirizine 10 mg', 'Metformin 500 mg', 'Amlodipine 5 mg', 'Pantoprazole 40 mg', 'Ibuprofen 400 mg', 'Vitamin D3 60,000 IU', 'Salbutamol inhaler', 'Cough syrup'];
export const TIMES = ['Morning', 'Noon', 'Evening', 'Night'] as const;
export interface Medicine {
  id: string;
  name: string;
  /** Tablets or doses at each of the four times. */
  doses: [number, number, number, number];
  days: number;
  food: 'After food' | 'Before food' | 'Any time';
}
export interface Prescription {
  id: string;
  number: string;
  patientId: string;
  doctorId: string;
  date: string;
  diagnosis: string;
  medicines: Medicine[];
  advice: string;
  /** Next visit after this many days; 0 for none. */
  next: number;
  signature?: string;
}
export const prescriptions = createStore<Prescription[]>([
  { id: 'rx1', number: 'RX-7001', patientId: 'pt1', doctorId: 'd1', date: isoDate(day(0)), diagnosis: 'Migraine', medicines: [{ id: 'm1', name: 'Paracetamol 500 mg', doses: [1, 0, 0, 1], days: 5, food: 'After food' }], advice: 'Rest in a dark room and drink water.', next: 14 },
  { id: 'rx2', number: 'RX-7002', patientId: 'pt12', doctorId: 'd5', date: isoDate(day(-1)), diagnosis: 'Tonsillitis', medicines: [{ id: 'm1', name: 'Amoxicillin 500 mg', doses: [1, 0, 1, 0], days: 7, food: 'After food' }, { id: 'm2', name: 'Cough syrup', doses: [1, 1, 0, 1], days: 5, food: 'Any time' }], advice: 'Warm water and soft food.', next: 7 },
]);
/** Words of an allergy note that appear in the name of a medicine, or a known family. A help for the screen, not a medical check. */
const FAMILY: Record<string, string[]> = { penicillin: ['amoxicillin', 'ampicillin'], ibuprofen: ['ibuprofen'], aspirin: ['aspirin', 'ibuprofen'] };
export function allergyHit(allergies: string, medicine: string): boolean {
  const name = medicine.toLowerCase();
  return allergies.toLowerCase().split(/[\s,]+/).some((a) => a.length > 3 && a !== 'medicines' && (name.includes(a) || (FAMILY[a] ?? []).some((m) => name.includes(m))));
}
export const amountOf = (m: Medicine) => m.doses.reduce((a, b) => a + b, 0) * m.days;
