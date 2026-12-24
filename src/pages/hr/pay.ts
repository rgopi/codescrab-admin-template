/**
 * Salary maths for the payroll page. The rates are sample values to show how a
 * payslip is built. Check them with your accountant before you pay anyone.
 */
export const PAY_RULES = {
  /** Share of the monthly gross. */
  basic: 0.4,
  /** House rent allowance, share of basic. */
  hra: 0.5,
  /** Provident fund, share of basic up to the wage limit. */
  pf: 0.12,
  pfWageLimit: 15000,
  professionalTax: 200,
  /** Yearly tax-free amount, then tax bands: up to this income, this rate. */
  standardDeduction: 75000,
  bands: [[400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15], [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3]] as [number, number][],
  /** No tax at or below this yearly income. */
  noTaxUpTo: 1200000,
};

export function yearlyTax(gross: number): number {
  const income = Math.max(0, gross - PAY_RULES.standardDeduction);
  if (income <= PAY_RULES.noTaxUpTo) return 0;
  let tax = 0;
  let from = 0;
  for (const [to, rate] of PAY_RULES.bands) {
    if (income > from) tax += (Math.min(income, to) - from) * rate;
    from = to;
  }
  return Math.round(tax);
}

export interface Payslip {
  earnings: [label: string, amount: number][];
  deductions: [label: string, amount: number][];
  gross: number;
  cut: number;
  net: number;
  paidDays: number;
  days: number;
}
/** Payslip for one month. Unpaid days lower every earning in proportion. */
export function payslip(yearlyPay: number, days: number, unpaid = 0, bonus = 0): Payslip {
  const paidDays = Math.max(0, days - unpaid);
  const part = days ? paidDays / days : 0;
  const month = yearlyPay / 12;
  const basic = Math.round(month * PAY_RULES.basic * part);
  const hra = Math.round(basic * PAY_RULES.hra);
  const special = Math.max(0, Math.round(month * part) - basic - hra);
  const gross = basic + hra + special + bonus;
  const earnings: Payslip['earnings'] = [['Basic', basic], ['House rent allowance', hra], ['Special allowance', special], ...(bonus ? [['Bonus', bonus] as [string, number]] : [])];
  const deductions: Payslip['deductions'] = [
    ['Provident fund', Math.round(Math.min(basic, PAY_RULES.pfWageLimit) * PAY_RULES.pf)],
    ['Professional tax', gross > 0 ? PAY_RULES.professionalTax : 0],
    ['Income tax', Math.round((yearlyTax(yearlyPay + bonus) / 12) * part)],
  ];
  const cut = deductions.reduce((n, [, v]) => n + v, 0);
  return { earnings, deductions, gross, cut, net: Math.max(0, gross - cut), paidDays, days };
}
