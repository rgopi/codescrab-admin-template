import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { BarChart, LineChart, PieChart } from '@/plugins/charts/Charts';
import { cn } from '@/utilities/cn';
import { FY_MONTHS, inr, inrShort, seeded } from '../dashboards/kit';
import { DEPARTMENTS, docTotals, EMPLOYEES, useDocs, useProjects } from './data';

type ReportId = 'pl' | 'receivables' | 'headcount' | 'projects' | 'expenses' | 'gst';
const REPORTS: { id: ReportId; title: string; group: string; icon: string; description: string }[] = [
  { id: 'pl', title: 'Profit and loss', group: 'Finance', icon: 'trending-up', description: 'Income, costs and profit by month.' },
  { id: 'receivables', title: 'Receivables ageing', group: 'Finance', icon: 'clock', description: 'Unpaid invoices by how late they are.' },
  { id: 'gst', title: 'GST summary', group: 'Finance', icon: 'file-text', description: 'Tax collected on invoices, by rate.' },
  { id: 'expenses', title: 'Spend by department', group: 'Finance', icon: 'wallet', description: 'Salary and other costs per department.' },
  { id: 'headcount', title: 'Headcount', group: 'People', icon: 'users', description: 'People by department and status.' },
  { id: 'projects', title: 'Project budgets', group: 'Projects', icon: 'briefcase', description: 'Budget against spend for every project.' },
];
const csv = (rows: (string | number)[][], name: string) => {
  const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

export default function ReportsPage() {
  const toast = useToast();
  const docs = useDocs();
  const projects = useProjects();
  const [id, setId] = useState<ReportId>('pl');
  const [range, setRange] = useState('fy');
  const [sched, setSched] = useState(false);
  const [email, setEmail] = useState('gopi@yourdomain.com');
  const [freq, setFreq] = useState('Monthly');
  const [err, setErr] = useState('');
  const rep = REPORTS.find((r) => r.id === id)!;
  const r = seeded(91);
  const months = FY_MONTHS.slice(0, range === 'q3' ? 9 : range === 'h1' ? 6 : 9).slice(range === 'q3' ? 6 : 0);

  const body = useMemo(() => {
    if (id === 'pl') {
      const income = months.map(() => Math.round(1_900_000 + r() * 800_000));
      const cost = income.map((v) => Math.round(v * (0.6 + r() * 0.18)));
      const rows = months.map((m, i) => [m, income[i]!, cost[i]!, income[i]! - cost[i]!]);
      return {
        chart: <BarChart title="Income and costs" labels={months} series={[{ name: 'Income', data: income }, { name: 'Costs', data: cost }]} format={(v) => inrShort(v)} />,
        head: ['Month', 'Income', 'Costs', 'Profit'],
        rows,
        money: [1, 2, 3],
      };
    }
    if (id === 'receivables') {
      const open = docs.filter((d) => d.kind === 'invoice' && ['Sent', 'Overdue', 'Partly paid'].includes(d.status));
      const buckets = [['Not due', (n: number) => n >= 0], ['1–30 days', (n: number) => n < 0 && n >= -30], ['31–60 days', (n: number) => n < -30 && n >= -60], ['Over 60 days', (n: number) => n < -60]] as const;
      const rows = buckets.map(([label, f]) => {
        const l = open.filter((d) => f(d.dueIn));
        return [label, l.length, l.reduce((a, d) => a + docTotals(d).total, 0)];
      });
      return { chart: <PieChart title="Unpaid by age" innerRatio={0.6} data={rows.map((x) => ({ label: String(x[0]), value: Number(x[2]) }))} format={(v) => inr(v)} />, head: ['Age', 'Invoices', 'Amount'], rows, money: [2] };
    }
    if (id === 'gst') {
      const rates = [5, 12, 18, 28];
      const inv = docs.filter((d) => d.kind === 'invoice' && d.status !== 'Draft' && d.status !== 'Cancelled');
      const rows = rates.map((g) => {
        const lines = inv.flatMap((d) => d.lines.filter((l) => l.gst === g));
        const taxable = lines.reduce((a, l) => a + l.qty * l.rate, 0);
        return [`${g}%`, taxable, Math.round((taxable * g) / 100)];
      });
      return { chart: <BarChart title="GST collected by rate" labels={rows.map((x) => String(x[0]))} series={[{ name: 'GST', data: rows.map((x) => Number(x[2])) }]} format={(v) => inrShort(v)} />, head: ['Rate', 'Taxable value', 'GST'], rows, money: [1, 2] };
    }
    if (id === 'expenses') {
      const rows = DEPARTMENTS.map((d) => {
        const salary = EMPLOYEES.filter((e) => e.department === d).reduce((a, e) => a + e.ctc, 0);
        return [d, salary, Math.round(salary * (0.08 + r() * 0.2))];
      });
      return { chart: <BarChart title="Yearly cost by department" stacked labels={[...DEPARTMENTS]} series={[{ name: 'Salaries', data: rows.map((x) => Number(x[1])) }, { name: 'Other', data: rows.map((x) => Number(x[2])) }]} format={(v) => inrShort(v)} />, head: ['Department', 'Salaries', 'Other costs'], rows, money: [1, 2] };
    }
    if (id === 'headcount') {
      const rows = DEPARTMENTS.map((d) => {
        const l = EMPLOYEES.filter((e) => e.department === d);
        return [d, l.length, l.filter((e) => e.status === 'Active').length, l.filter((e) => e.type !== 'Full-time').length];
      });
      const trendData = months.map((_, i) => EMPLOYEES.length - months.length + i + 1);
      return { chart: <LineChart title="Headcount over time" labels={months} series={[{ name: 'People', data: trendData }]} showLegend={false} />, head: ['Department', 'People', 'Active', 'Contract and interns'], rows, money: [] };
    }
    const rows = projects.map((p) => [p.name, p.budget, p.spent, p.budget - p.spent]);
    return { chart: <BarChart title="Budget and spend" horizontal labels={projects.map((p) => p.name)} series={[{ name: 'Budget', data: projects.map((p) => p.budget) }, { name: 'Spent', data: projects.map((p) => p.spent) }]} format={(v) => inrShort(v)} />, head: ['Project', 'Budget', 'Spent', 'Left'], rows, money: [1, 2, 3] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, range, docs, projects]);

  const groups = [...new Set(REPORTS.map((x) => x.group))];
  return (
    <>
      <PageHeader title="Reports" description="Ready-made business reports. Download as CSV or get them by email." breadcrumbs={[{ label: 'Business' }, { label: 'Reports' }]} />
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="Reports" className="space-y-4">
          {groups.map((g) => (
            <div key={g}>
              <p className="mb-1 px-2 text-xs font-semibold uppercase text-fg-muted">{g}</p>
              <ul>
                {REPORTS.filter((x) => x.group === g).map((x) => (
                  <li key={x.id}>
                    <button type="button" aria-current={id === x.id ? 'page' : undefined} onClick={() => setId(x.id)} className={cn('flex w-full items-center gap-2 rounded-control px-2 py-2 text-start text-sm', id === x.id ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg hover:bg-surface-muted')}>
                      <Icon name={x.icon} size={16} />
                      {x.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-48 flex-1">
                <h2 className="text-lg font-semibold text-fg">{rep.title}</h2>
                <p className="text-sm text-fg-muted">{rep.description}</p>
              </div>
              {['pl', 'headcount'].includes(id) && (
                <Select aria-label="Period" value={range} onChange={(e) => setRange(e.target.value)} className="w-44">
                  <option value="fy">FY 2026-27 to date</option>
                  <option value="h1">April to September</option>
                  <option value="q3">October to December</option>
                </Select>
              )}
              <Button variant="outline" tone="secondary" icon="download" onClick={() => { csv([body.head, ...body.rows], rep.title.toLowerCase().replace(/ /g, '-')); toast.success('CSV downloaded'); }}>
                CSV
              </Button>
              <Button variant="outline" tone="secondary" icon="mail" onClick={() => { setErr(''); setSched(true); }}>
                Schedule
              </Button>
            </div>
          </Card>
          {body.chart}
          <Card flush>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase text-fg-muted">
                    {body.head.map((h, i) => <th key={h} className={cn('px-4 py-2 font-semibold', i ? 'text-end' : 'text-start')}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {body.rows.map((row) => (
                    <tr key={String(row[0])} className="border-b border-border last:border-0">
                      {row.map((c, i) => (
                        <td key={i} className={cn('px-4 py-2', i ? 'text-end tabular-nums' : 'font-medium text-fg', typeof c === 'number' && c < 0 && 'text-danger-soft-fg')}>
                          {body.money.includes(i) ? inr(Number(c)) : c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {body.rows.length > 1 && (
                  <tfoot>
                    <tr className="border-t-2 border-border font-semibold">
                      <td className="px-4 py-2">Total</td>
                      {body.head.slice(1).map((_, k) => {
                        const total = body.rows.reduce((a, row) => a + Number(row[k + 1]), 0);
                        return <td key={k} className="px-4 py-2 text-end tabular-nums">{body.money.includes(k + 1) ? inr(total) : total}</td>;
                      })}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </Card>
        </div>
      </div>
      <Modal
        open={sched}
        onClose={() => setSched(false)}
        title={`Email "${rep.title}"`}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setSched(false)}>Cancel</Button>
            <Button
              onClick={() => {
                const list = email.split(',').map((x) => x.trim()).filter(Boolean);
                if (!list.length || list.some((x) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x))) return setErr('Enter one or more valid emails, separated by commas.');
                setSched(false);
                toast.success('Report scheduled', `${freq} to ${list.join(', ')}`);
              }}
            >
              Schedule
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Send to" error={err || undefined} hint="Separate several emails with commas">
            <Input value={email} invalid={!!err} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="How often">
            <Select value={freq} onChange={(e) => setFreq(e.target.value)}>
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Quarterly</option>
            </Select>
          </Field>
          <p className="flex items-center gap-2 text-sm text-fg-muted">
            <Badge tone="info" size="sm">CSV</Badge> attached to each email.
          </p>
        </div>
      </Modal>
    </>
  );
}
