/**
 * Licence and third-party data shown on the legal pages. Keep it in sync with
 * THIRD_PARTY_NOTICES.md and package.json when you add or update a dependency
 * or a bundled dataset.
 */

export const MIT = (copyright: string) => `MIT License

${copyright}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

export type Kind = 'Runtime library' | 'Build tool' | 'Bundled data';
export interface ThirdParty {
  id: string;
  name: string;
  version: string;
  kind: Kind;
  licence: string;
  copyright: string;
  url: string;
  usedFor: string;
  /** Where it ends up in this project. */
  usedIn: string;
  /** Full licence text, when it must ship with the product. */
  text?: string;
}

export const THIRD_PARTY: ThirdParty[] = [
  { id: 'react', name: 'React', version: '19.3.1', kind: 'Runtime library', licence: 'MIT', copyright: 'Copyright (c) Meta Platforms, Inc. and affiliates.', url: 'https://github.com/facebook/react', usedFor: 'User interface rendering', usedIn: 'App bundle' },
  { id: 'react-dom', name: 'React DOM', version: '19.3.1', kind: 'Runtime library', licence: 'MIT', copyright: 'Copyright (c) Meta Platforms, Inc. and affiliates.', url: 'https://github.com/facebook/react', usedFor: 'Rendering React in the browser', usedIn: 'App bundle' },
  { id: 'scheduler', name: 'scheduler', version: '0.28.0', kind: 'Runtime library', licence: 'MIT', copyright: 'Copyright (c) Meta Platforms, Inc. and affiliates.', url: 'https://github.com/facebook/react', usedFor: 'React’s task scheduling (installed with React DOM)', usedIn: 'App bundle' },
  { id: 'react-router', name: 'React Router', version: '7.18.7', kind: 'Runtime library', licence: 'MIT', copyright: 'Copyright (c) React Training LLC 2015-2019\nCopyright (c) Remix Software Inc. 2020-2021\nCopyright (c) Shopify Inc. 2022-2023', url: 'https://github.com/remix-run/react-router', usedFor: 'Page routing (react-router and react-router-dom)', usedIn: 'App bundle' },
  { id: 'cookie', name: 'cookie', version: '1.1.1', kind: 'Runtime library', licence: 'MIT', copyright: 'Copyright (c) 2012-2014 Roman Shtylman', url: 'https://github.com/jshttp/cookie', usedFor: 'Installed with React Router', usedIn: 'Dependency of React Router' },
  { id: 'set-cookie-parser', name: 'set-cookie-parser', version: '2.7.3', kind: 'Runtime library', licence: 'MIT', copyright: 'Copyright (c) 2015 Nathan Friedly', url: 'https://github.com/nfriedly/set-cookie-parser', usedFor: 'Installed with React Router', usedIn: 'Dependency of React Router' },
  { id: 'tailwindcss', name: 'Tailwind CSS', version: '4.3.5', kind: 'Build tool', licence: 'MIT', copyright: 'Copyright (c) Tailwind Labs, Inc.', url: 'https://github.com/tailwindlabs/tailwindcss', usedFor: 'Generates the CSS at build time (with @tailwindcss/vite)', usedIn: 'Build only; the output CSS is generated from this project’s classes' },
  { id: 'vite', name: 'Vite', version: '8.4.4', kind: 'Build tool', licence: 'MIT', copyright: 'Copyright (c) 2019-present, VoidZero Inc. and Vite contributors', url: 'https://github.com/vitejs/vite', usedFor: 'Development server and production build (with @vitejs/plugin-react 6.3.1)', usedIn: 'Build only' },
  { id: 'typescript', name: 'TypeScript', version: '7.0.2', kind: 'Build tool', licence: 'Apache-2.0', copyright: 'Microsoft Corporation (Apache License 2.0, no separate copyright line)', url: 'https://github.com/microsoft/TypeScript', usedFor: 'Type checking', usedIn: 'Build only' },
  {
    id: 'natural-earth',
    name: 'Natural Earth, Admin 0 countries (India point of view)',
    version: '1:10m',
    kind: 'Bundled data',
    licence: 'Public domain',
    copyright: 'Made with Natural Earth.',
    url: 'https://www.naturalearthdata.com',
    usedFor: 'World map country shapes, simplified and re-projected',
    usedIn: 'src/plugins/maps/data/world.ts',
  },
  {
    id: 'indian-shapefiles',
    name: 'INDIAN-SHAPEFILES (India states)',
    version: 'INDIA_STATES.geojson',
    kind: 'Bundled data',
    licence: 'MIT',
    copyright: 'Copyright (c) 2022',
    url: 'https://github.com/datta07/INDIAN-SHAPEFILES',
    usedFor: 'India map states and union territories, simplified and projected',
    usedIn: 'src/plugins/maps/data/india.ts',
    text: MIT('Copyright (c) 2022'),
  },
  {
    id: 'flag-icons',
    name: 'flag-icons',
    version: '7.8.0 + 6ab5517',
    kind: 'Bundled data',
    licence: 'MIT',
    copyright: 'Copyright (c) 2013 Panayiotis Lipiridis',
    url: 'https://github.com/lipis/flag-icons',
    usedFor: 'Country flags (4:3 and square), whitespace removed',
    usedIn: 'public/flags/4x3/*.svg, public/flags/1x1/*.svg',
    text: MIT('Copyright (c) 2013 Panayiotis Lipiridis'),
  },
];

export type Impact = 'Applied' | 'Documented' | 'No change needed';
export interface Update {
  id: string;
  source: string;
  repo: string;
  sha: string;
  title: string;
  /** Commit time (UTC). */
  at: string;
  pr?: number;
  impact: Impact;
  detail: string;
  files: string[];
}

/** When the third-party sources were last checked for changes (UTC). */
export const LAST_CHECKED = '2026-12-16T12:15:00Z';

export const UPDATES: Update[] = [
  {
    id: 'u3',
    source: 'flag-icons',
    repo: 'lipis/flag-icons',
    sha: '0d7e1dc47b147f33201fcc745cf741c55d9973ac',
    title: 'Set the flag IDs in svgo instead of yarn ids',
    at: '2026-12-15T23:53:45Z',
    pr: 1552,
    impact: 'No change needed',
    detail: 'Upstream build tooling now adds id="flag-icons-<code>" to each flag during optimisation and drops the separate flag-ids.py step. The flag artwork is unchanged, and all 258 flags in public/flags already carry these IDs (checked).',
    files: ['svgo.config.js', 'package.json', 'flag-ids.py (removed)', 'README.md', 'CONTRIBUTING.md', 'CHANGELOG.md'],
  },
  {
    id: 'u2',
    source: 'flag-icons',
    repo: 'lipis/flag-icons',
    sha: '934c0a26e46109c87a7a4765f152c9d275e91779',
    title: 'Document the Safari rendering glitch with detailed flags',
    at: '2026-12-15T23:44:53Z',
    pr: 1551,
    impact: 'Documented',
    detail: 'Safari can draw detailed flags such as Spain, Portugal and Malta with glitches when the size is a multiple of 12 px. It is a Safari bug that the SVG files cannot fix. The note is now in the Flags plugin docs and the README: use a size such as 13 px or 20 px instead.',
    files: ['README.md', 'CHANGELOG.md'],
  },
  {
    id: 'u1',
    source: 'flag-icons',
    repo: 'lipis/flag-icons',
    sha: '6ab55171b97c272cd046f92a3376be7414c94915',
    title: 'Fix the Canada flag symmetry',
    at: '2026-12-15T23:44:13Z',
    pr: 1550,
    impact: 'Applied',
    detail: 'The maple leaf is now the official symmetric one and centred in both sizes, and the square flag’s red bands are even. Both public/flags/4x3/ca.svg and public/flags/1x1/ca.svg were replaced with the new files.',
    files: ['flags/4x3/ca.svg', 'flags/1x1/ca.svg', 'CHANGELOG.md'],
  },
];
