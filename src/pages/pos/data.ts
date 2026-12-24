import { createStore, readArray } from '@/utilities/store';
import type { BillDiscount, BillLine, BillTotals } from './bill';

export type PayMethod = 'Cash' | 'UPI' | 'Card';
export interface Sale {
  id: string;
  number: string;
  /** ISO date and time. */
  at: string;
  lines: BillLine[];
  discount: BillDiscount;
  totals: BillTotals;
  method: PayMethod;
  received: number;
  customer: string;
  phone: string;
  cashier: string;
  refunded?: boolean;
}
/** Sales made at the counter, newest first. Kept in this browser. */
export const sales = createStore<Sale[]>([], { key: 'codescrab:pos-sales', read: readArray<Sale>((s) => typeof s.number === 'string' && Array.isArray(s.lines) && !!s.totals) });
export const nextBill = () => `POS-${1001 + Math.max(0, ...sales.get().map((s) => Number(s.number.slice(4)) - 1000))}`;

export interface HeldBill {
  id: string;
  name: string;
  lines: BillLine[];
  discount: BillDiscount;
}
export const held = createStore<HeldBill[]>([], { key: 'codescrab:pos-held', read: readArray<HeldBill>((s) => typeof s.id === 'string' && Array.isArray(s.lines) && !!s.discount) });
