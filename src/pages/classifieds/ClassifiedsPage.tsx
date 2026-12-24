import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Drawer } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { adImage, ads, CATEGORIES, CONDITIONS, favourites, NO_AD_FILTERS, PLACES, searchAds, type AdFilters } from './data';
import { AdsFrame, HeartButton } from './kit';

export default function ClassifiedsPage() {
  const all = useStore(ads);
  const loved = useStore(favourites);
  const [f, setF] = useState(NO_AD_FILTERS);
  const [mine, setMine] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [drawer, setDrawer] = useState(false);
  const set = (p: Partial<AdFilters>) => setF((x) => ({ ...x, ...p }));
  const shown = searchAds(all, f).filter((a) => !mine || loved.includes(a.id));
  const clear = () => { setF(NO_AD_FILTERS); setMine(false); };
  const filters = (
    <div className="grid gap-4">
      <Field label="Condition"><Select value={f.condition} onChange={(e) => set({ condition: e.target.value })}><option value="">Any</option>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</Select></Field>
      <Field label="Place"><Select value={f.place} onChange={(e) => set({ place: e.target.value })}><option value="">Everywhere</option>{PLACES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Price from"><Input type="number" min="0" value={f.min || ''} onChange={(e) => set({ min: Math.max(0, Number(e.target.value)) })} /></Field><Field label="to" error={f.max > 0 && f.max < f.min && 'Lower than the first price.'}><Input type="number" min="0" value={f.max || ''} onChange={(e) => set({ max: Math.max(0, Number(e.target.value)) })} /></Field></div>
      <Button variant={mine ? 'soft' : 'outline'} icon="heart" aria-pressed={mine} onClick={() => setMine(!mine)}>My favourites ({loved.length})</Button>
      <Button variant="ghost" onClick={clear}>Clear filters</Button>
    </div>
  );
  return (
    <AdsFrame>
      <section className="border-b border-border bg-primary-soft text-primary-soft-fg">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">Find something good nearby</h1>
          <div className="mt-6 max-w-2xl"><Input size="lg" type="search" icon="search" aria-label="Search ads" placeholder="Bicycle, table, lessons" value={f.query} onChange={(e) => set({ query: e.target.value })} /></div>
          <div role="group" aria-label="Category" className="mt-5 flex flex-wrap gap-2">{CATEGORIES.map((c) => <button key={c.id} type="button" aria-pressed={f.category === c.id} onClick={() => set({ category: f.category === c.id ? '' : c.id })} className={cn('inline-flex items-center gap-2 rounded-control border px-3.5 py-2 text-sm font-medium', f.category === c.id ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg hover:border-primary')}><Icon name={c.icon} size={17} />{c.id}</button>)}</div>
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className="hidden lg:block">{filters}</aside>
        <section aria-label="Ads">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <p role="status" className="me-auto text-fg-muted">{shown.length} {shown.length === 1 ? 'ad' : 'ads'}</p>
            <Button size="sm" variant="outline" icon="filter" className="lg:hidden" onClick={() => setDrawer(true)}>Filters</Button>
            <Select aria-label="Order" value={f.sort} onChange={(e) => set({ sort: e.target.value as AdFilters['sort'] })} className="w-40"><option value="newest">Newest first</option><option value="cheap">Lowest price</option><option value="expensive">Highest price</option></Select>
            <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />
          </div>
          {shown.length ? (
            <ul className={cn('grid gap-5', view === 'grid' && 'sm:grid-cols-2 xl:grid-cols-3')}>
              {shown.map((a) => (
                <li key={a.id} className={cn('group relative overflow-hidden rounded-card border border-border bg-surface', view === 'list' && 'grid grid-cols-[7rem_1fr] sm:grid-cols-[12rem_1fr]')}>
                  <img src={adImage(a).src} alt="" loading="lazy" className={cn('w-full object-cover', view === 'grid' ? 'aspect-[4/3]' : 'h-full')} />
                  <div className="p-4"><p className="text-lg font-bold text-fg">{inr(a.price)}</p><h2 className="font-medium text-fg"><Link to={`/classifieds/ad/${a.id}`} className="group-hover:text-link after:absolute after:inset-0">{a.title}</Link></h2><p className="mt-2 flex items-center justify-between gap-2 text-sm text-fg-muted"><span>{a.place}</span><Badge size="sm" tone="info">{a.condition}</Badge></p></div>
                  <span className="absolute end-2 top-2 z-10 rounded-control bg-surface"><HeartButton ad={a} /></span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="search" title={mine && !loved.length ? 'No favourites yet' : 'No ad matches'} description={mine && !loved.length ? 'Press the heart on an ad to keep it here.' : 'Try another word or fewer filters.'} actions={<Button variant="outline" onClick={clear}>Show all ads</Button>} />
          )}
        </section>
      </div>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filters" footer={<Button block onClick={() => setDrawer(false)}>Show {shown.length} ads</Button>}>{filters}</Drawer>
    </AdsFrame>
  );
}
