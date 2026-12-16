import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { Select } from '@/components/forms/Input';
import { useToast } from '@/components/feedback/Toast';
import { Table } from '@/components/tables/Table';
import { PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, inr, inrShort } from '../../dashboards/kit';
import { getCustomer, SELLER_STATE, useOrders } from '../data';
import { statGrid } from '../shared';

const MONTHS = ['December 2026', 'November 2026', 'October 2026'];

/** GST summary: taxable value and CGST, SGST and IGST by rate and by state. */
export default function TaxReportPage() {
  const orders = useOrders();
  const toast = useToast();
  const [month, setMonth] = useState(MONTHS[0]!);
  // Sample orders are scaled up so the report has realistic totals.
  const scale = month === MONTHS[0] ? 38 : month === MONTHS[1] ? 44 : 61;

  const { byRate, byState, totals } = useMemo(() => {
    const rate = new Map<number, { taxable: number; cgst: number; sgst: number; igst: number }>();
    const state = new Map<string, { taxable: number; tax: number; orders: number }>();
    orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        const c = getCustomer(o.customerId);
        const intra = c?.state === SELLER_STATE;
        o.lines.forEach((l) => {
          const gross = l.qty * l.price * scale;
          const tax = (gross * l.gst) / (100 + l.gst);
          const r = rate.get(l.gst) ?? { taxable: 0, cgst: 0, sgst: 0, igst: 0 };
          r.taxable += gross - tax;
          if (intra) {
            r.cgst += tax / 2;
            r.sgst += tax / 2;
          } else r.igst += tax;
          rate.set(l.gst, r);
          const st = state.get(c?.state ?? '—') ?? { taxable: 0, tax: 0, orders: 0 };
          st.taxable += gross - tax;
          st.tax += tax;
          state.set(c?.state ?? '—', st);
        });
        const st = state.get(c?.state ?? '—')!;
        st.orders += scale;
      });
    const byRate = [...rate.entries()].sort((a, b) => a[0] - b[0]).map(([gst, v]) => ({ gst, ...v }));
    const byState = [...state.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.tax - a.tax);
    const totals = byRate.reduce((a, r) => ({ taxable: a.taxable + r.taxable, cgst: a.cgst + r.cgst, sgst: a.sgst + r.sgst, igst: a.igst + r.igst }), { taxable: 0, cgst: 0, sgst: 0, igst: 0 });
    return { byRate, byState, totals };
  }, [orders, scale]);
  const tax = totals.cgst + totals.sgst + totals.igst;
  const refundAdj = Math.round(tax * 0.03);

  return (
    <>
      <DashboardHeader
        title="Tax report"
        description={`GST on sales from ${SELLER_STATE}. Same-state sales carry CGST and SGST; other states carry IGST.`}
        action={
          <div className="flex gap-2">
            <Select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-44">
              {MONTHS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Select>
            <Button icon="download" onClick={() => toast.info('GSTR-1 file ready', 'Connect your GST software or API to file it.')}>
              GSTR-1
            </Button>
          </div>
        }
      />
      <Alert tone="info" className="mb-6" title="For reference only">
        Check these figures with your accountant before filing. Returns and credit notes are adjusted below.
      </Alert>
      <div className={statGrid}>
        <StatCard label="Taxable value" value={inrShort(totals.taxable)} icon="rupee" />
        <StatCard label="CGST + SGST" value={inrShort(totals.cgst + totals.sgst)} changeLabel="Within the state" icon="receipt" tone="info" />
        <StatCard label="IGST" value={inrShort(totals.igst)} changeLabel="Other states" icon="truck" tone="warning" />
        <StatCard label="Net GST payable" value={inrShort(tax - refundAdj)} changeLabel={`After ${inrShort(refundAdj)} credit notes`} icon="bank" tone="success" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Card title="By GST rate" flush>
          <Table
            rowKey={(r) => String(r.gst)}
            rows={byRate}
            stackOnMobile
            columns={[
              { key: 'gst', header: 'Rate', cell: (r) => <span className="font-medium text-fg">{r.gst}%</span> },
              { key: 't', header: 'Taxable value', align: 'end', cell: (r) => inr(r.taxable) },
              { key: 'c', header: 'CGST', align: 'end', cell: (r) => inr(r.cgst) },
              { key: 's', header: 'SGST', align: 'end', cell: (r) => inr(r.sgst) },
              { key: 'i', header: 'IGST', align: 'end', cell: (r) => inr(r.igst) },
              { key: 'x', header: 'Total tax', align: 'end', cell: (r) => <span className="font-semibold">{inr(r.cgst + r.sgst + r.igst)}</span> },
            ]}
          />
          <div className="flex justify-between border-t border-border px-5 py-3 text-sm font-semibold text-fg">
            <span>Total</span>
            <span className="tabular-nums">{inr(tax)}</span>
          </div>
        </Card>
        <PieChart title="Tax by rate" innerRatio={0.6} format={inrShort} data={byRate.map((r) => ({ label: `${r.gst}%`, value: Math.round(r.cgst + r.sgst + r.igst) }))} centerLabel="GST" />
      </div>
      <Card title="By place of supply" flush>
        <Table
          rowKey={(r) => r.name}
          rows={byState}
          stackOnMobile
          columns={[
            { key: 'n', header: 'State', cell: (r) => <span className="font-medium text-fg">{r.name}{r.name === SELLER_STATE && ' (home state)'}</span> },
            { key: 'o', header: 'Orders', align: 'end', cell: (r) => r.orders.toLocaleString('en-IN') },
            { key: 't', header: 'Taxable value', align: 'end', cell: (r) => inr(r.taxable) },
            { key: 'x', header: 'GST', align: 'end', cell: (r) => inr(r.tax) },
            { key: 'k', header: 'Type', cell: (r) => (r.name === SELLER_STATE ? 'CGST + SGST' : 'IGST'), hideBelow: 'md' },
          ]}
        />
      </Card>
    </>
  );
}
