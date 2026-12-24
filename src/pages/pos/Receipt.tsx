import { Barcode } from '@/plugins/codes/Codes';
import { inr } from '../dashboards/kit';
import { SELLER } from '../ecommerce/sales/InvoicesPage';
import { lineTotal } from './bill';
import type { Sale } from './data';

/** UPI link that opens a payment app with the amount filled in. Use your own UPI ID. */
export const upiLink = (amount: number, note: string) => `upi://pay?pa=yourbusiness@bank&pn=${encodeURIComponent(SELLER.name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;

/** Bill for an 80 mm receipt printer. */
export function Receipt({ sale }: { sale: Sale }) {
  const t = sale.totals;
  const line = 'border-t border-dashed border-border-strong';
  return (
    <article aria-label={`Bill ${sale.number}`} className="print-area mx-auto w-full max-w-[80mm] bg-surface p-3 font-mono text-xs text-fg">
      <header className="text-center">
        <p className="text-sm font-bold">{SELLER.name}</p>
        <p>{SELLER.address}</p>
        <p>GSTIN {SELLER.gstin}</p>
        <p className="mt-1 font-bold uppercase">{sale.refunded ? 'Refunded bill' : 'Tax invoice'}</p>
      </header>
      <div className={`mt-2 py-2 ${line}`}>
        <p className="flex justify-between gap-2"><span>{sale.number}</span><span>{new Date(sale.at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span></p>
        <p>Cashier: {sale.cashier}</p>
        {sale.customer && <p>Customer: {sale.customer} {sale.phone}</p>}
      </div>
      <table className={`w-full ${line}`}>
        <thead><tr><th scope="col" className="py-1 text-start">Item</th><th scope="col" className="py-1 text-end">Qty</th><th scope="col" className="py-1 text-end">Amount</th></tr></thead>
        <tbody>
          {sale.lines.map((l) => (
            <tr key={l.id} className="align-top">
              <td className="py-0.5 pe-2">{l.name}<span className="block text-fg-muted">{inr(l.price)}{l.off ? `, ${l.off}% off` : ''}, GST {l.gst}%</span></td>
              <td className="py-0.5 text-end">{l.qty}</td>
              <td className="py-0.5 text-end">{inr(lineTotal(l), 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className={`mt-1 grid gap-0.5 pt-2 ${line}`}>
        {([
          ['Subtotal', inr(t.subtotal, 2)],
          ...(t.lineDiscount + t.billDiscount > 0 ? [['Discount', `- ${inr(t.lineDiscount + t.billDiscount, 2)}`]] : []),
          ...(t.roundOff ? [['Round off', inr(t.roundOff, 2)]] : []),
        ] as [string, string][]).map(([k, v]) => <div key={k} className="flex justify-between"><dt>{k}</dt><dd>{v}</dd></div>)}
        <div className="flex justify-between text-sm font-bold"><dt>Total</dt><dd>{inr(t.total, 2)}</dd></div>
        <div className="flex justify-between"><dt>{sale.method}</dt><dd>{inr(sale.received, 2)}</dd></div>
        {sale.received > t.total && <div className="flex justify-between"><dt>Change</dt><dd>{inr(sale.received - t.total, 2)}</dd></div>}
      </dl>
      <table className={`mt-2 w-full ${line}`}>
        <thead><tr>{['GST', 'Taxable', 'CGST', 'SGST'].map((h, i) => <th key={h} scope="col" className={i ? 'py-1 text-end' : 'py-1 text-start'}>{h}</th>)}</tr></thead>
        <tbody>{t.tax.map((x) => <tr key={x.rate}><td>{x.rate}%</td><td className="text-end">{inr(x.taxable, 2)}</td><td className="text-end">{inr(x.gst / 2, 2)}</td><td className="text-end">{inr(x.gst / 2, 2)}</td></tr>)}</tbody>
      </table>
      <footer className={`mt-2 grid justify-items-center gap-1 pt-3 text-center ${line}`}>
        <Barcode value={sale.number} height={28} className="h-14" />
        <p>Prices include GST. Exchange within 7 days with this bill.</p>
        <p className="font-bold">Thank you, visit again</p>
      </footer>
    </article>
  );
}
