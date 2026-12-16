# Third-party notices

CodeScrab Admin has no third-party UI, chart, icon or map runtime dependency. Its runtime libraries are React, React DOM and React Router (MIT), listed at the end. Three public datasets were downloaded once and converted into the template's own files by `tools/geo/build.py`. Their notices are below.

## Natural Earth: world country boundaries

- Used in: `src/plugins/maps/data/world.ts` (simplified and re-projected)
- Source: Natural Earth 1:10m Cultural Vectors, Admin 0 Countries, **India point of view** (`ne_10m_admin_0_countries_ind`), https://www.naturalearthdata.com
- Licence: public domain. "Made with Natural Earth."

## INDIAN-SHAPEFILES: India states and union territories

- Used in: `src/plugins/maps/data/india.ts` (simplified, projected; Dadra and Nagar Haveli and Daman and Diu merged into one UT)
- Source: https://github.com/datta07/INDIAN-SHAPEFILES (`INDIA/INDIA_STATES.geojson`)
- The external boundary was checked to show the whole of Jammu and Kashmir and Ladakh as on Survey of India maps.

```text
MIT License

Copyright (c) 2022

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
SOFTWARE.
```

## flag-icons: country flags

- Used in: `public/flags/4x3/*.svg`, `public/flags/1x1/*.svg` (whitespace removed)
- Source: https://github.com/lipis/flag-icons, version 7.8.0, with later upstream changes below

### flag-icons changes since 7.8.0 (checked 16 Dec 2026)

| Commit (UTC) | Change | What we did |
| --- | --- | --- |
| `6ab5517` 15 Dec 23:44 (#1550) | Fix the Canada flag symmetry: official symmetric maple leaf, centred square flag | Replaced `public/flags/4x3/ca.svg` and `public/flags/1x1/ca.svg` |
| `934c0a2` 15 Dec 23:44 (#1551) | Document the Safari rendering glitch with detailed flags at multiples of 12px | Added the note to the Flags plugin docs and README |
| `0d7e1dc` 15 Dec 23:53 (#1552) | Set flag IDs (`flag-icons-<code>`) in svgo instead of `yarn ids` | Build tooling only; all our flags already have these IDs |

```text
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Runtime libraries

All MIT licensed. Full texts are in each package's `LICENSE` file in `node_modules` and on the in-app Third-party notices page (`/legal/third-party`).

| Package | Version | Copyright |
| --- | --- | --- |
| react, react-dom, scheduler | 19.3.1, 19.3.1, 0.28.0 | Copyright (c) Meta Platforms, Inc. and affiliates. |
| react-router, react-router-dom | 7.18.7 | Copyright (c) React Training LLC 2015-2019; Remix Software Inc. 2020-2021; Shopify Inc. 2022-2023 |
| cookie | 1.1.1 | Copyright (c) 2012-2014 Roman Shtylman |
| set-cookie-parser | 2.7.3 | Copyright (c) 2015 Nathan Friedly |

Build tools (not shipped): Tailwind CSS 4.3.5 (MIT), Vite 8.4.4 (MIT), @vitejs/plugin-react 6.3.1 (MIT), TypeScript 7.0.2 (Apache-2.0).
