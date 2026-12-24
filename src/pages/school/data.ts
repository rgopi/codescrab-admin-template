/** Sample data for the school pages. Students are shared by the results and the fees. */
import type { Tone } from '@/utilities/tones';
import { createStore } from '@/utilities/store';
import { day, isoDate, PHONE } from '../business/data';
import { seeded } from '@/utilities/random';

export const CLASSES = ['8 A', '8 B', '9 A', '9 B', '10 A', '10 B'];
export const SUBJECTS = ['English', 'Tamil', 'Maths', 'Science', 'Social science'];
export const SUBJECT_TONE: Record<string, Tone> = { English: 'info', Tamil: 'warning', Maths: 'primary', Science: 'success', 'Social science': 'danger', Sports: 'secondary', Art: 'secondary', Computer: 'info' };

export interface Student {
  id: string;
  roll: string;
  name: string;
  className: string;
  gender: string;
  born: string;
  parent: string;
  phone: string;
  bus: boolean;
  status: string;
}
const FIRST = ['Aarav', 'Diya', 'Vihaan', 'Anika', 'Kabir', 'Saanvi', 'Reyansh', 'Myra', 'Ishaan', 'Zara', 'Arnav', 'Kiara', 'Dhruv', 'Riya', 'Advik', 'Navya'];
const LAST = ['Rao', 'Nair', 'Sheikh', 'Mathew', 'Prasad', 'Babu', 'Dsouza', 'Anand', 'Mishra', 'Pillai', 'Thakur'];
export const students = createStore<Student[]>(
  Array.from({ length: 48 }, (_, i) => {
    const last = LAST[(i * 5) % LAST.length]!;
    return { id: `st${i + 1}`, roll: String(1001 + i), name: `${FIRST[(i * 3) % FIRST.length]} ${last}`, className: CLASSES[i % CLASSES.length]!, gender: ((i * 3) % FIRST.length) % 2 ? 'Girl' : 'Boy', born: isoDate(day(-365 * (13 + Math.floor((i % 6) / 2)) - i * 6)), parent: `${['Suresh', 'Lakshmi', 'George', 'Fatima'][i % 4]} ${last}`, phone: PHONE, bus: i % 3 === 0, status: i === 20 ? 'Left' : 'Active' };
  }),
);
export const inClass = (all: Student[], c: string) => all.filter((s) => s.className === c && s.status === 'Active').sort((a, b) => a.name.localeCompare(b.name));

/* ---------------------------------------------------------------- results */
export const EXAMS = ['First term', 'Half-yearly', 'Final'];
/** Marks out of 100, keyed by "exam:student:subject". A missing mark means the student was away. */
export const marks = createStore<Record<string, number>>(
  Object.fromEntries(EXAMS.slice(0, 2).flatMap((x, e) => students.get().flatMap((s, i) => SUBJECTS.map((sub, k) => [`${x}:${s.id}:${sub}`, Math.min(99, Math.round(36 + seeded(i * 97 + e * 7 + 5)() * 50 + ((i * 7 + k * 11 + e * 5) % 17)))] as const)))),
);
export const PASS = 35;
export const GRADES: [from: number, grade: string, tone: Tone][] = [[91, 'A1', 'success'], [81, 'A2', 'success'], [71, 'B1', 'info'], [61, 'B2', 'info'], [51, 'C1', 'warning'], [41, 'C2', 'warning'], [35, 'D', 'secondary'], [0, 'E', 'danger']];
export const gradeOf = (m: number) => GRADES.find(([from]) => m >= from) ?? GRADES.at(-1)!;
export interface Result {
  marks: (number | undefined)[];
  total: number;
  percent: number;
  passed: boolean;
  complete: boolean;
}
export function resultOf(all: Record<string, number>, exam: string, studentId: string): Result {
  const list = SUBJECTS.map((s) => all[`${exam}:${studentId}:${s}`]);
  const total = list.reduce<number>((n, m) => n + (m ?? 0), 0);
  return { marks: list, total, percent: total / SUBJECTS.length, complete: list.every((m) => m !== undefined), passed: list.every((m) => m !== undefined && m >= PASS) };
}

/* -------------------------------------------------------------- timetable */
export const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const PERIODS = ['8:30 to 9:15', '9:15 to 10:00', '10:15 to 11:00', '11:00 to 11:45', '12:30 to 1:15', '1:15 to 2:00'];
export const TEACHERS: Record<string, string[]> = {
  English: ['Ms. Clara Joseph', 'Mr. Dev Malik'], Tamil: ['Ms. Selvi Murugan', 'Mr. Kumaran Raj'], Maths: ['Mr. Harish Gowda', 'Ms. Uma Shankar'], Science: ['Ms. Nisha Verma', 'Mr. Paul Antony'],
  'Social science': ['Mr. Rafiq Ansari', 'Ms. Jaya Menon'], Sports: ['Mr. Bala Kannan'], Art: ['Ms. Esha Roy'], Computer: ['Mr. Tejas Kulkarni'],
};
export interface Lesson {
  subject: string;
  teacher: string;
}
/** Keyed by "class:day:period". */
export type Timetable = Record<string, Lesson | undefined>;
export const timetable = createStore<Timetable>(
  (() => {
    const t: Timetable = {};
    const subjects = Object.keys(TEACHERS);
    CLASSES.forEach((c, ci) =>
      WEEK.forEach((_, d) =>
        PERIODS.forEach((_, p) => {
          // Shifting the subject by class keeps two classes from needing one teacher at the same time.
          const subject = subjects[(ci + d * 3 + p) % subjects.length]!;
          t[`${c}:${d}:${p}`] = { subject, teacher: TEACHERS[subject]![ci % TEACHERS[subject]!.length]! };
        }),
      ),
    );
    return t;
  })(),
);
/** Class that has this teacher in the same period. */
export const teacherClash = (t: Timetable, className: string, d: number, p: number, teacher: string) => CLASSES.find((c) => c !== className && t[`${c}:${d}:${p}`]?.teacher === teacher);

/* ------------------------------------------------------------------- fees */
export const FEE_ITEMS: [string, number][] = [['Tuition', 18000], ['Books and exams', 3500], ['Bus', 6000]];
export const TERMS = ['Term 1', 'Term 2', 'Term 3'];
export const feeOf = (s: Student) => FEE_ITEMS.filter(([k]) => k !== 'Bus' || s.bus);
export interface FeePayment {
  id: string;
  receipt: string;
  studentId: string;
  term: string;
  amount: number;
  method: string;
  date: string;
}
const total = (s: Student) => feeOf(s).reduce((n, [, v]) => n + v, 0);
export const payments = createStore<FeePayment[]>(
  students.get().flatMap((s, i) =>
    TERMS.slice(0, 2).flatMap((term, t) => (t === 1 && i % 3 === 1 ? [] : [{ id: `fp${i}-${t}`, receipt: `FR-${3001 + i * 2 + t}`, studentId: s.id, term, amount: t === 1 && i % 5 === 0 ? 10000 : total(s), method: ['UPI', 'Cash', 'Bank transfer'][i % 3]!, date: isoDate(day(-(150 - t * 100) + (i % 12))) }])),
  ),
);
export const feeState = (s: Student, term: string, paid: FeePayment[]) => {
  const due = total(s);
  const got = paid.filter((p) => p.studentId === s.id && p.term === term).reduce((n, p) => n + p.amount, 0);
  return { due, got, left: Math.max(0, due - got), status: got >= due ? 'Paid' : got > 0 ? 'Part paid' : 'Not paid' };
};
export const FEE_TONE: Record<string, Tone> = { Paid: 'success', 'Part paid': 'warning', 'Not paid': 'danger' };
