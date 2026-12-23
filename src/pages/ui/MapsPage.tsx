import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { MapEmbed } from '@/plugins/maps/MapEmbed';
import { IndiaMap, WorldMap } from '@/plugins/maps/Maps';
import { projectIndia, projectWorld } from '@/plugins/maps/projections';
import type { MapMarker, MapRoute } from '@/plugins/maps/VectorMap';

const PLACES = [
  { id: 'blr', name: 'Bengaluru', kind: 'Main warehouse', at: [77.59, 12.97], stock: 18400, tone: 'primary' },
  { id: 'mum', name: 'Mumbai', kind: 'Port store', at: [72.88, 19.08], stock: 12100, tone: 'info' },
  { id: 'del', name: 'New Delhi', kind: 'North hub', at: [77.21, 28.61], stock: 9800, tone: 'success' },
  { id: 'kol', name: 'Kolkata', kind: 'East hub', at: [88.36, 22.57], stock: 5200, tone: 'warning' },
  { id: 'hyd', name: 'Hyderabad', kind: 'Pickup point', at: [78.49, 17.39], stock: 2600, tone: 'danger' },
  { id: 'che', name: 'Chennai', kind: 'Pickup point', at: [80.27, 13.08], stock: 3100, tone: 'danger' },
] as const;
const place = (id: string) => PLACES.find((p) => p.id === id)!;
const point = (id: string) => projectIndia(place(id).at[0], place(id).at[1]);

const ROUTES = {
  south: { label: 'South loop', stops: ['blr', 'che', 'hyd', 'blr'], days: '2 days' },
  west: { label: 'West run', stops: ['blr', 'hyd', 'mum'], days: '2 days' },
  north: { label: 'North line', stops: ['mum', 'del', 'kol'], days: '4 days' },
} as const;
type RouteId = keyof typeof ROUTES;

const FLIGHTS = [['Dubai', 55.27, 25.2], ['Singapore', 103.82, 1.35], ['London', -0.13, 51.51], ['Nairobi', 36.82, -1.29], ['Sydney', 151.21, -33.87]] as const;

const CODE = `const [x, y] = projectIndia(77.59, 12.97); // longitude, latitude

<IndiaMap
  markers={[{ id: 'blr', label: 'Bengaluru', x, y, tone: 'primary', popup: <p>Main warehouse</p> }]}
  routes={[{ id: 'r1', label: 'Bengaluru to Mumbai', points: [[x, y], projectIndia(72.88, 19.08)], dashed: true }]}
/>`;

export default function MapsPage() {
  const [one, setOne] = useState<string>('blr');
  const [route, setRoute] = useState<RouteId>('south');
  const [kinds, setKinds] = useState({ hubs: true, pickups: true });
  const markers = useMemo<MapMarker[]>(
    () =>
      PLACES.filter((p) => (p.kind === 'Pickup point' ? kinds.pickups : kinds.hubs)).map((p) => {
        const [x, y] = projectIndia(p.at[0], p.at[1]);
        return {
          id: p.id,
          label: `${p.name}, ${p.kind.toLowerCase()}`,
          x,
          y,
          tone: p.tone,
          size: p.kind === 'Pickup point' ? 4 : 5.5,
          popup: (
            <>
              <p className="font-semibold">{p.name}</p>
              <p className="text-fg-muted">{p.kind}</p>
              <p className="mt-1">{p.stock.toLocaleString('en-IN')} items in stock</p>
            </>
          ),
        };
      }),
    [kinds],
  );
  const single = (() => {
    const [x, y] = point(one);
    return [{ id: one, label: place(one).name, x, y, tone: 'danger' as const, size: 6 }];
  })();
  const r = ROUTES[route];
  const routeLines: MapRoute[] = [{ id: route, label: `${r.label}: ${r.stops.map((s) => place(s).name).join(' to ')}`, points: r.stops.map((s) => point(s)), tone: 'primary', dashed: true }];
  const routeStops: MapMarker[] = [...new Set<string>(r.stops)].map((s) => ({ id: s, label: place(s).name, x: point(s)[0], y: point(s)[1], tone: 'primary', size: 5, pulse: false }));
  const home = projectWorld(77.59, 12.97);
  const flights = FLIGHTS.map(([name, lon, lat]) => ({ name, at: projectWorld(lon, lat) }));

  return (
    <>
      <PageHeader title="Maps" description="Markers, popups, routes and a provider embed, with maps that work offline." breadcrumbs={[{ label: 'Components' }, { label: 'Maps' }]} />
      <Alert tone="info" title="Simulated data" className="mb-6">
        Places, stock and routes on this page are made up. Only the outlines and city positions are real, and they are stored in the project, so no map service is contacted.
      </Alert>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Basic map with one marker" actions={<SegmentedControl label="City" size="sm" value={one} onChange={setOne} options={['blr', 'del', 'kol'].map((id) => ({ value: id, label: place(id).name }))} />}>
          <IndiaMap label={`Map of India with a marker on ${place(one).name}`} markers={single} className="mx-auto max-w-md" />
          <p className="mt-3 text-sm text-fg-muted">Point at a state to see its name. Zoom with the buttons and drag to move.</p>
        </Card>
        <Card title="Several markers with popups" subtitle="Click a marker, or focus it and press Enter.">
          <div className="mb-3 flex flex-wrap gap-6">
            <Switch label="Warehouses and hubs" checked={kinds.hubs} onChange={(hubs) => setKinds({ ...kinds, hubs })} />
            <Switch label="Pickup points" checked={kinds.pickups} onChange={(pickups) => setKinds({ ...kinds, pickups })} />
          </div>
          <IndiaMap label="Warehouses and pickup points in India" markers={markers} className="mx-auto max-w-md" />
        </Card>
        <Card title="Delivery routes" actions={<SegmentedControl<RouteId> label="Route" size="sm" value={route} onChange={setRoute} options={(Object.keys(ROUTES) as RouteId[]).map((id) => ({ value: id, label: ROUTES[id].label }))} />}>
          <IndiaMap label={`Route: ${r.label}`} markers={routeStops} routes={routeLines} className="mx-auto max-w-md" />
          <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm text-fg">
            {r.stops.map((s, i) => <li key={i} className="flex items-center gap-2"><Badge tone="primary">{i + 1}</Badge>{place(s).name}</li>)}
            <li className="ms-auto text-fg-muted">{r.days}, simulated</li>
          </ol>
        </Card>
        <Card title="Map provider" subtitle="An embedded street map when a provider is set, the local map when it is not.">
          <MapEmbed title="Office location" lon={77.59} lat={12.97} label="Bengaluru office" />
        </Card>
        <Card title="Curved routes on a world map" className="lg:col-span-2">
          <WorldMap
            label="Export routes from Bengaluru"
            markers={[{ id: 'home', label: 'Bengaluru', x: home[0], y: home[1], tone: 'danger', size: 4 }, ...flights.map((f) => ({ id: f.name, label: f.name, x: f.at[0], y: f.at[1], tone: 'primary' as const, size: 3, pulse: false }))]}
            routes={flights.map((f) => ({ id: f.name, label: `Bengaluru to ${f.name}`, points: [home, f.at], curved: true, tone: 'primary' }))}
          />
        </Card>
        <Card title="Code" className="lg:col-span-2" actions={<div className="flex flex-wrap gap-4"><Link to="/ui/plugins/india-map" className="text-sm text-link hover:underline">India map docs</Link><Link to="/ui/plugins/world-map" className="text-sm text-link hover:underline">World map docs</Link></div>}>
          <CodeBlock code={CODE} />
          <p className="mt-4 text-sm text-fg-muted">
            Provider setup and the <code className="rounded bg-surface-muted px-1 py-0.5 text-xs">VITE_MAP_EMBED_URL</code> variable are explained in the <Link to="/documentation" className="text-link hover:underline">documentation</Link>.
          </p>
          <Button size="sm" variant="outline" tone="secondary" className="mt-4" onClick={() => { setOne('blr'); setRoute('south'); setKinds({ hubs: true, pickups: true }); }}>Reset the examples</Button>
        </Card>
      </div>
    </>
  );
}
