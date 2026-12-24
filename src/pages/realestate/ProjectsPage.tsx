import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Badge, EmptyState, Progress } from '@/components/feedback/Feedback';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { inrShort, kpiGrid } from '../dashboards/kit';
import { BUILDINGS, CITIES, filterBuildings, fromPrice, NO_FILTERS, STATUS_TONE, STATUSES, TYPES, type BuildingProject } from './data';

export default function ProjectsPage() {
  const [f, setF] = useState(NO_FILTERS);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const set = (p: Partial<typeof f>) => setF({ ...f, ...p });
  const rest = filterBuildings(BUILDINGS, { ...f, status: 'All' });
  const shown = filterBuildings(rest, { ...NO_FILTERS, status: f.status });
  const count = (s: string) => BUILDINGS.filter((b) => b.status === s).length;
  return (
    <>
      <PageHeader title="Building projects" description="Current, upcoming and finished projects with their prices and free homes. Sample data." />
      <div className={kpiGrid}>
        {([['building', 'Projects', BUILDINGS.length], ['key', 'Booking open', count('Booking open')], ['calendar', 'Upcoming', count('Upcoming')], ['home', 'Homes and plots free', BUILDINGS.reduce((n, b) => n + b.units - b.sold, 0)]] as const).map(([icon, label, v]) => <Card key={label}><div className="flex items-center gap-4"><span className="grid size-11 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name={icon} /></span><div><p className="text-2xl font-bold text-fg tabular-nums">{v}</p><p className="text-sm text-fg-muted">{label}</p></div></div></Card>)}
      </div>
      <Card className="my-6">
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FilterPills label="Status" value={f.status} onChange={(status) => set({ status })} options={['All', ...STATUSES].map((s) => ({ value: s, label: s, count: s === 'All' ? rest.length : rest.filter((b) => b.status === s).length }))} />
            <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }]} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Input type="search" icon="search" placeholder="Name or place" aria-label="Search projects" value={f.query} onChange={(e) => set({ query: e.target.value })} />
            <Select aria-label="City" value={f.city} onChange={(e) => set({ city: e.target.value })}><option value="">Every city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select>
            <Select aria-label="Type" value={f.type} onChange={(e) => set({ type: e.target.value })}><option value="">Every type</option>{TYPES.map((c) => <option key={c}>{c}</option>)}</Select>
            <Select aria-label="Highest price" value={f.max} onChange={(e) => set({ max: Number(e.target.value) })}><option value={0}>Any price</option>{[5e6, 8e6, 1e7, 2e7].map((v) => <option key={v} value={v}>Up to {inrShort(v)}</option>)}</Select>
          </div>
        </div>
      </Card>
      <p role="status" className="sr-only">{shown.length} projects shown</p>
      {shown.length ? (
        <div className={cn('grid gap-6', view === 'grid' && 'sm:grid-cols-2 xl:grid-cols-3')}>{shown.map((b) => <ProjectTile key={b.slug} b={b} list={view === 'list'} />)}</div>
      ) : (
        <EmptyState icon="building" title="No project matches" description="Try a higher price or another city." actions={<Button variant="outline" onClick={() => setF(NO_FILTERS)}>Clear filters</Button>} />
      )}
    </>
  );
}

function ProjectTile({ b, list }: { b: BuildingProject; list: boolean }) {
  return (
    <article className={cn('group relative overflow-hidden rounded-card border border-border bg-surface', list && 'sm:grid sm:grid-cols-[16rem_1fr]')}>
      <img src={b.images[0]!.src} alt="" loading="lazy" className={cn('w-full object-cover', list ? 'aspect-video sm:aspect-auto sm:h-full' : 'aspect-video')} />
      <div className="grid gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="text-lg font-semibold text-fg"><Link to={`/real-estate/projects/${b.slug}`} className="group-hover:text-link after:absolute after:inset-0">{b.name}</Link></h2><p className="flex items-center gap-1 text-sm text-fg-muted"><Icon name="map-pin" size={14} />{b.area}, {b.city}</p></div>
          <Badge tone={STATUS_TONE[b.status]}>{b.status}</Badge>
        </div>
        {list && <p className="text-sm text-fg-muted">{b.summary}</p>}
        <p className="text-sm text-fg-muted">{b.type}, from <b className="text-base text-fg">{inrShort(fromPrice(b))}</b></p>
        {b.status === 'Upcoming' ? <p className="text-sm text-fg-muted">{b.units} planned</p> : <Progress size="sm" label={`${b.sold} of ${b.units} sold`} value={Math.round((b.sold / b.units) * 100)} />}
      </div>
    </article>
  );
}
