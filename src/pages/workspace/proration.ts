export type Cycle = 'monthly' | 'yearly';
/** Cost of changing plan today: the unused part of the old price is taken off the new one. */
export function changeCost(oldPrice: number, newPrice: number, daysLeft: number, daysInPeriod: number) {
  const credit = Math.round((oldPrice * Math.min(daysInPeriod, Math.max(0, daysLeft))) / daysInPeriod);
  return { credit, due: Math.max(0, newPrice - credit), carry: Math.max(0, credit - newPrice) };
}
