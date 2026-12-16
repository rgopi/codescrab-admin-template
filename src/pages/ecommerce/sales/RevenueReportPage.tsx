import { useState } from 'react';
import { Card, StatCard } from '@/components/cards/Card';
import { Select } from '@/components/forms/Input';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart } from '@/plugins/charts/Charts';
import { cn } from '@/utilities/cn';
import { DashboardHeader, FY_MONTHS, inr, inrShort, pct, trend } from '../../dashboards/kit';
import { statGrid } from '../shared';

const FY = { '2026-27': { seed: 7, base: 3200000 }, '2025-26': { seed: 11, base: 2400000 } } as const;
type Year = keyof typeof FY;

/** Financial-year revenue (April to March), with gross to net breakdown. */
export default function RevenueReportPage() {
  const [year, setYear] = useState<Year>('2026-27');
  const { seed, base } = FY[year];
  const gross = trend(seed, 12, base, 0.04, 0.1);
  const prev = trend(seed + 4, 12, base * 0.78, 0.035, 0.1);
  // Only April to December have happened in the current year.
  const months = year === '2026-27' ? 9 : 12;
  const rows = FY_MONTHS.slice(0, months).map((m, i) => {
    const g = gross[i]!;
    const discounts = Math.round(g * 0.06);
    const returns = Math.round(g * 0.035);
    const gst = Math.round((g - discounts - returns) * 0.13);
    const net = g - discounts - returns - gst;
    return { m, g, discounts, returns, gst, net, growth: ((g - prev[i]!) / prev[i]!) * 100 };
  });
  const sum = (k: 'g' | 'discounts' | 'returns' | 'gst' | 'net') => rows.reduce((a, r) => a + r[k], 0);

  return (
    <>
      <DashboardHeader
        title="Revenue report"
        description="Gross sales to net revenue, month by month for the financial year."
        action={
          <Select aria-label="Financial year" value={year} onChange={(e) => setYear(e.target.value as Year)} className="w-40">
            {Object.keys(FY).map((y) => (
              <option key={y} value={y}>
                FY {y}
              </option>
            ))}
          </Select>
        }
      />
      <div className={statGrid}>
        <StatCard label="Gross sales" value={inrShort(sum('g'))} change={18.2} icon="rupee" />
        <StatCard label="Discounts and returns" value={inrShort(sum('discounts') + sum('returns'))} icon="percent" tone="warning" />
        <StatCard label="GST collected" value={inrShort(sum('gst'))} icon="receipt" tone="info" />
        <StatCard label="Net revenue" value={inrShort(sum('net'))} change={16.7} icon="wallet" tone="success" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <LineChart
          title="Gross sales vs last year"
          labels={FY_MONTHS.slice(0, months)}
          series={[
            { name: `FY ${year}`, data: gross.slice(0, months) },
            { name: 'Previous year', data: prev.slice(0, months) },
          ]}
          format={inrShort}
        />
        <BarChart
          title="Gross to net"
          labels={FY_MONTHS.slice(0, months)}
          stacked
          series={[
            { name: 'Net revenue', data: rows.map((r) => r.net) },
            { name: 'GST', data: rows.map((r) => r.gst) },
            { name: 'Discounts', data: rows.map((r) => r.discounts) },
            { name: 'Returns', data: rows.map((r) => r.returns) },
          ]}
          format={inrShort}
        />
      </div>
      <Card title="Monthly breakdown" flush>
        <Table
          rowKey={(r) => r.m}
          rows={rows}
          stackOnMobile
          columns={[
            { key: 'm', header: 'Month', cell: (r) => <span className="font-medium text-fg">{r.m}</span> },
            { key: 'g', header: 'Gross sales', align: 'end', cell: (r) => inr(r.g), sortValue: (r) => r.g },
            { key: 'd', header: 'Discounts', align: 'end', cell: (r) => `− ${inr(r.discounts)}`, hideBelow: 'md' },
            { key: 'r', header: 'Returns', align: 'end', cell: (r) => `− ${inr(r.returns)}`, hideBelow: 'md' },
            { key: 't', header: 'GST', align: 'end', cell: (r) => `− ${inr(r.gst)}`, hideBelow: 'lg' },
            { key: 'n', header: 'Net revenue', align: 'end', cell: (r) => <span className="font-semibold">{inr(r.net)}</span>, sortValue: (r) => r.net },
            { key: 'y', header: 'vs last year', align: 'end', cell: (r) => <span className={cn(r.growth >= 0 ? 'text-success-soft-fg' : 'text-danger-soft-fg')}>{r.growth >= 0 ? '+' : ''}{pct(r.growth)}</span> },
          ]}
        />
        <div className="flex flex-wrap justify-between gap-2 border-t border-border px-5 py-3 text-sm font-semibold text-fg">
          <span>Total, {months} months</span>
          <span className="tabular-nums">
            {inr(sum('g'))} gross · {inr(sum('net'))} net
          </span>
        </div>
      </Card>
    </>
  );
}
