/** Bill maths for the counter. Prices include GST, so the tax is worked out backwards. */
export interface BillLine {
  id: string;
  name: string;
  price: number;
  qty: number;
  /** GST rate in percent. */
  gst: number;
  /** Percent off this line. */
  off?: number;
}
export interface BillDiscount {
  kind: 'percent' | 'amount';
  value: number;
}
export interface BillTotals {
  items: number;
  subtotal: number;
  lineDiscount: number;
  billDiscount: number;
  /** One entry for each GST rate on the bill. */
  tax: { rate: number; taxable: number; gst: number }[];
  gst: number;
  /** Difference to the nearest rupee. */
  roundOff: number;
  total: number;
}
const paise = (n: number) => Math.round(n * 100) / 100;

export const lineTotal = (l: BillLine) => paise(l.price * l.qty * (1 - Math.min(100, Math.max(0, l.off ?? 0)) / 100));

export function billTotals(lines: BillLine[], discount: BillDiscount = { kind: 'percent', value: 0 }): BillTotals {
  const subtotal = paise(lines.reduce((n, l) => n + l.price * l.qty, 0));
  const net = paise(lines.reduce((n, l) => n + lineTotal(l), 0));
  const value = Math.max(0, discount.value || 0);
  const billDiscount = paise(Math.min(net, discount.kind === 'percent' ? (net * Math.min(100, value)) / 100 : value));
  // The bill discount lowers the taxable value of every line in the same proportion.
  const keep = net ? (net - billDiscount) / net : 0;
  const rates = new Map<number, number>();
  for (const l of lines) rates.set(l.gst, (rates.get(l.gst) ?? 0) + lineTotal(l) * keep);
  const tax = [...rates].sort((a, b) => a[0] - b[0]).map(([rate, gross]) => {
    const gst = paise((gross * rate) / (100 + rate));
    return { rate, gst, taxable: paise(gross - gst) };
  });
  const exact = paise(net - billDiscount);
  const total = Math.round(exact);
  return { items: lines.reduce((n, l) => n + l.qty, 0), subtotal, lineDiscount: paise(subtotal - net), billDiscount, tax, gst: paise(tax.reduce((n, t) => n + t.gst, 0)), roundOff: paise(total - exact), total };
}

/** Notes a customer is likely to hand over for this total. */
export function cashSuggestions(total: number): number[] {
  const up = [10, 50, 100, 500, 2000].map((n) => Math.ceil(total / n) * n);
  return [...new Set([total, ...up])].sort((a, b) => a - b).slice(0, 5);
}
