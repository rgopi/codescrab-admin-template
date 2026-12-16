import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { BarChart, PieChart } from '@/plugins/charts/Charts';
import { cn } from '@/utilities/cn';
import { DashboardHeader, FY_MONTHS, inr, inrShort, num, periodScale, seeded, usePeriod } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { DEPARTMENTS, docTotals, dueLabel, EMPLOYEES, PROJECT_TONE, useDocs, useProjects, useTasks } from './data';

export default function BusinessDashboardPage() {
  const [period, setPeriod] = usePeriod();
  const s = periodScale[period];
  const navigate = useNavigate();
  const projects = useProjects();
  const tasks = useTasks();
  const docs = useDocs();
  const invoices = docs.filter((d) => d.kind === 'invoice');
  const outstanding = invoices.filter((d) => ['Sent', 'Overdue', 'Partly paid'].includes(d.status));
  const overdue = invoices.filter((d) => d.status === 'Overdue');
  const r = seeded(77);
  const months = FY_MONTHS.slice(0, 9);
  const income = months.map(() => Math.round(1_800_000 + r() * 900_000));
  const spend = income.map((v) => Math.round(v * (0.62 + r() * 0.2)));
  const dueSoon = tasks.filter((t) => t.status !== 'done' && t.dueIn <= 3).sort((a, b) => a.dueIn - b.dueIn).slice(0, 6);
  const active = projects.filter((p) => p.status !== 'Completed').sort((a, b) => a.dueIn - b.dueIn).slice(0, 5);

  return (
    <>
      <DashboardHeader title="Business dashboard" description="Cash, projects, people and what needs you today." period={period} onPeriod={setPeriod} action={<Button icon="plus" onClick={() => navigate('/business/invoices')}>New invoice</Button>} />
      <div className={statGrid}>
        <StatCard label="Revenue" value={inrShort(income.reduce((a, b) => a + b, 0) * s * 0.11)} change={9.4} icon="trending-up" />
        <StatCard label="Outstanding invoices" value={inrShort(outstanding.reduce((a, d) => a + docTotals(d).total, 0))} changeLabel={`${overdue.length} overdue`} icon="file-text" tone="warning" />
        <StatCard label="Active projects" value={num(projects.filter((p) => p.status !== 'Completed').length)} changeLabel={`${projects.filter((p) => p.status === 'At risk').length} at risk`} icon="briefcase" tone="info" />
        <StatCard label="Headcount" value={num(EMPLOYEES.length)} changeLabel={`${EMPLOYEES.filter((e) => e.status === 'On leave').length} on leave today`} icon="users" tone="success" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <BarChart title="Income and spending (this financial year)" labels={months} series={[{ name: 'Income', data: income }, { name: 'Spending', data: spend }]} format={(v) => inrShort(v)} />
        <PieChart title="People by department" innerRatio={0.6} centerLabel="People" data={DEPARTMENTS.map((d) => ({ label: d, value: EMPLOYEES.filter((e) => e.department === d).length }))} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Projects by deadline" actions={<Link to="/business/projects" className="text-sm text-link hover:underline">All projects</Link>}>
          <ul className="space-y-4">
            {active.map((p) => (
              <li key={p.id}>
                <div className="mb-1 flex items-center gap-2 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium text-fg">{p.name}</span>
                  <Badge size="sm" tone={PROJECT_TONE[p.status]}>{p.status}</Badge>
                </div>
                <Progress value={p.progress} size="sm" tone={p.status === 'At risk' ? 'danger' : 'primary'} label={`${p.name} progress`} />
                <p className={cn('mt-1 text-xs', p.dueIn < 0 ? 'text-danger-soft-fg' : 'text-fg-muted')}>Due {dueLabel(p.dueIn).toLowerCase()} · {p.progress}%</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Tasks due soon" actions={<Link to="/business/tasks" className="text-sm text-link hover:underline">Board</Link>}>
          <ul className="space-y-3">
            {dueSoon.map((t) => (
              <li key={t.id} className="flex items-center gap-3">
                <Avatar name={t.assignee} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg">{t.title}</p>
                  <p className="truncate text-xs text-fg-muted">{t.assignee}</p>
                </div>
                <span className={cn('whitespace-nowrap text-xs', t.dueIn < 0 ? 'text-danger-soft-fg' : 'text-fg-muted')}>{dueLabel(t.dueIn)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Overdue invoices" actions={<Link to="/business/invoices" className="text-sm text-link hover:underline">Invoices</Link>}>
          {overdue.length === 0 ? (
            <p className="text-sm text-fg-muted">Nothing overdue.</p>
          ) : (
            <ul className="space-y-3">
              {overdue.slice(0, 6).map((d) => (
                <li key={d.id} className="flex items-center gap-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-fg">{d.party}</p>
                    <p className="text-xs text-fg-muted">{d.number} · {-d.dueIn} days late</p>
                  </div>
                  <span className="font-medium tabular-nums text-danger-soft-fg">{inr(docTotals(d).total)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
