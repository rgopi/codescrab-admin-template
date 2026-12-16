import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const FORBIDDEN = /bootstrap|admin-?lte|@mui|antd|chakra|mantine|headlessui|radix|daisyui|flowbite|chart\.?js|recharts|apexcharts|echarts|highcharts|d3|victory|nivo|date-?picker|flatpickr|fullcalendar|dayjs|moment|date-fns|lucide|heroicons|font-?awesome|feather|react-icons|tabler|bootstrap-icons|jquery|leaflet|mapbox/i;

test('runtime dependencies are React, React DOM and React Router only', () => {
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['react', 'react-dom', 'react-router-dom']);
});

test('no UI, chart, date picker, icon or map library in any dependency list', () => {
  for (const name of [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)]) assert.doesNotMatch(name, FORBIDDEN, name);
});

test('the source imports no package other than React and React Router', () => {
  // react-dom/server renders component examples to HTML for the explorer's HTML tab.
  const allowed = /^(react|react-dom|react-dom\/client|react-dom\/server|react\/jsx-runtime|react-router-dom)$/;
  const bad: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name))
        for (const m of readFileSync(p, 'utf8').matchAll(/(?:^|\n)\s*(?:import|export)[^'"\n]*?from\s+['"]([^'"]+)['"]/g))
          if (!m[1]!.startsWith('.') && !m[1]!.startsWith('@/') && !allowed.test(m[1]!)) bad.push(`${p.slice(ROOT.length + 1)}: ${m[1]}`);
    }
  };
  walk(join(ROOT, 'src'));
  assert.deepEqual(bad, []);
});

test('no CSS outside Tailwind and the token files', () => {
  const css: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(css|scss|sass|less)$/.test(e.name)) css.push(p.slice(ROOT.length + 1).replace(/\\/g, '/'));
    }
  };
  walk(join(ROOT, 'src'));
  for (const f of css) assert.match(f, /^src\/(styles|themes)\//, f);
});
