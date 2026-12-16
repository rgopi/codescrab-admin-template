"""Converts the public data in .data-downloads/ into the template's own compact map and flag assets.

Run from the project root:  python -I tools/geo/build.py .data-downloads
Inputs (see THIRD_PARTY_NOTICES.md):
  ne_10m_admin_0_countries_ind.geojson  Natural Earth, India point of view (public domain)
  INDIA_STATES.geojson                  datta07/INDIAN-SHAPEFILES (MIT)
  flags/package/flags/{4x3,1x1}/*.svg   lipis/flag-icons 7.8.0 (MIT)
Outputs:
  src/plugins/maps/data/world.ts, src/plugins/maps/data/india.ts, src/plugins/flags/countries.ts, public/flags/{4x3,1x1}/*.svg
"""
import json, math, os, re, sys

SRC = sys.argv[1]
ROOT = os.getcwd()

# ---------------------------------------------------------------- geometry

def rdp(pts, eps):
    """Iterative Douglas-Peucker."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy) or 1e-12
        best, idx = -1.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = abs(dy * px - dx * py + bx * ay - by * ax) / norm if (dx or dy) else math.hypot(px - ax, py - ay)
            if d > best:
                best, idx = d, i
        if best > eps and idx > 0:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]

def area(r):
    s = 0.0
    for i in range(len(r)):
        x1, y1 = r[i]; x2, y2 = r[(i + 1) % len(r)]
        s += x1 * y2 - x2 * y1
    return s / 2

def centroid(r):
    a = area(r) or 1e-9
    cx = cy = 0.0
    for i in range(len(r)):
        x1, y1 = r[i]; x2, y2 = r[(i + 1) % len(r)]
        f = x1 * y2 - x2 * y1
        cx += (x1 + x2) * f; cy += (y1 + y2) * f
    return cx / (6 * a), cy / (6 * a)

def polygons(geom):
    return [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates']

def fmt(v):
    s = f'{v:.1f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s

def to_path(rings):
    out = []
    for r in rings:
        pts = []
        prev = None
        for x, y in r:
            q = (fmt(x), fmt(y))
            if q != prev:
                pts.append(q); prev = q
        if len(pts) < 3:
            continue
        out.append('M' + 'L'.join(f'{x} {y}' for x, y in pts) + 'Z')
    return ''.join(out)

def shape(geom, project, eps, min_area, keep_largest=True):
    """Project, simplify and drop specks. Returns (path, label point, bbox)."""
    rings = []
    for poly in polygons(geom):
        for k, ring in enumerate(poly):
            pr = [project(lon, lat) for lon, lat in ring]
            rings.append((k == 0, pr))
    outer = [r for o, r in rings if o]
    largest = max(outer, key=lambda r: abs(area(r))) if outer else None
    kept = []
    for is_outer, r in rings:
        s = rdp(r, eps)
        if len(s) < 4 or abs(area(s)) < min_area:
            if keep_largest and r is largest:
                s = rdp(r, eps / 4)
                if len(s) < 4:
                    s = r
            else:
                continue
        kept.append(s)
    lx, ly = centroid(largest)
    xs = [x for r in kept for x, _ in r]; ys = [y for r in kept for _, y in r]
    return to_path(kept), (round(lx, 1), round(ly, 1)), [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)]

# ---------------------------------------------------------------- world (Equal Earth)

A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
M = math.sqrt(3) / 2

def equal_earth(lon, lat):
    p = math.asin(M * math.sin(math.radians(lat)))
    p2 = p * p; p6 = p2 * p2 * p2
    x = math.radians(lon) * math.cos(p) / (M * (A1 + 3 * A2 * p2 + p6 * (7 * A3 + 9 * A4 * p2)))
    y = p * (A1 + A2 * p2 + p6 * (A3 + A4 * p2))
    return x, y

XMAX = equal_earth(180, 0)[0]
YMAX = equal_earth(0, 90)[1]
W = 1000.0
SCALE = W / (2 * XMAX)
H = 2 * YMAX * SCALE

def world_project(lon, lat):
    x, y = equal_earth(lon, lat)
    return (x + XMAX) * SCALE, (YMAX - y) * SCALE

world = json.load(open(os.path.join(SRC, 'ne_10m_admin_0_countries_ind.geojson'), encoding='utf-8'))
countries = []
seen = set()
for f in world['features']:
    p = f['properties']
    code = p['ISO_A2_EH'] if p['ISO_A2_EH'] != '-99' else None
    if not code:
        continue  # bases, reefs and indeterminate areas are drawn as part of the background only
    if code in seen:
        code = code + '-' + p['ADM0_A3']
    seen.add(code)
    path, label, bbox = shape(f['geometry'], world_project, eps=0.45, min_area=1.2)
    countries.append({
        'id': code, 'a3': p['ISO_A3_EH'], 'name': p['NAME_EN'] if p.get('NAME_EN') else p['NAME'],
        'continent': p['CONTINENT'], 'subregion': p['SUBREGION'], 'label': label, 'bbox': bbox, 'd': path,
    })
countries.sort(key=lambda c: c['name'])

def ts_str(s):
    return json.dumps(s, ensure_ascii=False)

def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(text)

HEADER = '/* Generated by tools/geo/build.py. Do not edit by hand. */\n'
lines = [HEADER, f"/** Source: Natural Earth 1:10m admin 0 countries, India point of view (public domain), simplified and projected with Equal Earth. */",
         "import type { MapRegion } from '../types';", '',
         f'export const WORLD_VIEWBOX = "0 0 {fmt(W)} {fmt(H)}";', '',
         'export const WORLD_REGIONS: MapRegion[] = [']
for c in countries:
    lines.append('  { id: %s, a3: %s, name: %s, group: %s, subgroup: %s, label: [%s, %s], bbox: [%s], d: %s },' % (
        ts_str(c['id']), ts_str(c['a3']), ts_str(c['name']), ts_str(c['continent']), ts_str(c['subregion']),
        c['label'][0], c['label'][1], ', '.join(str(v) for v in c['bbox']), ts_str(c['d'])))
lines.append('];\n')
write(os.path.join(ROOT, 'src/plugins/maps/data/world.ts'), '\n'.join(lines))

# ---------------------------------------------------------------- India states and UTs

STATES = {
    'ANDAMAN & NICOBAR': ('AN', 'Andaman and Nicobar Islands', 'ut', 'Sri Vijaya Puram'),
    'ANDHRA PRADESH': ('AP', 'Andhra Pradesh', 'state', 'Amaravati'),
    'ARUNACHAL PRADESH': ('AR', 'Arunachal Pradesh', 'state', 'Itanagar'),
    'ASSAM': ('AS', 'Assam', 'state', 'Dispur'),
    'BIHAR': ('BR', 'Bihar', 'state', 'Patna'),
    'CHANDIGARH': ('CH', 'Chandigarh', 'ut', 'Chandigarh'),
    'CHHATTISGARH': ('CG', 'Chhattisgarh', 'state', 'Raipur'),
    'DADRA & NAGAR HAVELI': ('DH', 'Dadra and Nagar Haveli and Daman and Diu', 'ut', 'Daman'),
    'DAMAN & DIU': ('DH', 'Dadra and Nagar Haveli and Daman and Diu', 'ut', 'Daman'),
    'DELHI': ('DL', 'Delhi', 'ut', 'New Delhi'),
    'GOA': ('GA', 'Goa', 'state', 'Panaji'),
    'GUJARAT': ('GJ', 'Gujarat', 'state', 'Gandhinagar'),
    'HARYANA': ('HR', 'Haryana', 'state', 'Chandigarh'),
    'HIMACHAL PRADESH': ('HP', 'Himachal Pradesh', 'state', 'Shimla'),
    'JAMMU & KASHMIR': ('JK', 'Jammu and Kashmir', 'ut', 'Srinagar (summer), Jammu (winter)'),
    'JHARKHAND': ('JH', 'Jharkhand', 'state', 'Ranchi'),
    'KARNATAKA': ('KA', 'Karnataka', 'state', 'Bengaluru'),
    'KERALA': ('KL', 'Kerala', 'state', 'Thiruvananthapuram'),
    'LADAKH': ('LA', 'Ladakh', 'ut', 'Leh'),
    'LAKSHADWEEP': ('LD', 'Lakshadweep', 'ut', 'Kavaratti'),
    'MADHYA PRADESH': ('MP', 'Madhya Pradesh', 'state', 'Bhopal'),
    'MAHARASHTRA': ('MH', 'Maharashtra', 'state', 'Mumbai'),
    'MANIPUR': ('MN', 'Manipur', 'state', 'Imphal'),
    'MEGHALAYA': ('ML', 'Meghalaya', 'state', 'Shillong'),
    'MIZORAM': ('MZ', 'Mizoram', 'state', 'Aizawl'),
    'NAGALAND': ('NL', 'Nagaland', 'state', 'Kohima'),
    'ODISHA': ('OD', 'Odisha', 'state', 'Bhubaneswar'),
    'PUDUCHERRY': ('PY', 'Puducherry', 'ut', 'Puducherry'),
    'PUNJAB': ('PB', 'Punjab', 'state', 'Chandigarh'),
    'RAJASTHAN': ('RJ', 'Rajasthan', 'state', 'Jaipur'),
    'SIKKIM': ('SK', 'Sikkim', 'state', 'Gangtok'),
    'TAMIL NADU': ('TN', 'Tamil Nadu', 'state', 'Chennai'),
    'TELANGANA': ('TG', 'Telangana', 'state', 'Hyderabad'),
    'TRIPURA': ('TR', 'Tripura', 'state', 'Agartala'),
    'UTTAR PRADESH': ('UP', 'Uttar Pradesh', 'state', 'Lucknow'),
    'UTTARAKHAND': ('UK', 'Uttarakhand', 'state', 'Dehradun'),
    'WEST BENGAL': ('WB', 'West Bengal', 'state', 'Kolkata'),
}

india = json.load(open(os.path.join(SRC, 'INDIA_STATES.geojson'), encoding='utf-8'))
LAT0 = math.radians(22.0)
lon_min, lat_min, lon_max, lat_max = 68.0, 6.6, 97.5, 37.2
IW = 600.0
isc = IW / ((lon_max - lon_min) * math.cos(LAT0))

def india_project(lon, lat):
    return (lon - lon_min) * math.cos(LAT0) * isc, (lat_max - lat) * isc

IH = (lat_max - lat_min) * isc
merged = {}
for f in india['features']:
    key = f['properties']['STNAME']
    if key not in STATES:
        raise SystemExit(f'Unknown state name: {key}')
    code = STATES[key][0]
    merged.setdefault(code, []).extend(polygons(f['geometry']))
if len(merged) != 36:
    raise SystemExit(f'Expected 36 states and UTs, got {len(merged)}')

by_code = {v[0]: v for v in STATES.values()}
regions = []
for code, polys in merged.items():
    path, label, bbox = shape({'type': 'MultiPolygon', 'coordinates': polys}, india_project, eps=0.3, min_area=0.15)
    _, name, kind, capital = by_code[code]
    regions.append((name, code, kind, capital, label, bbox, path))
regions.sort()

lines = [HEADER,
         '/** Source: datta07/INDIAN-SHAPEFILES INDIA_STATES (MIT), 28 states and 8 union territories, external boundary as on Survey of India maps',
         ' *  (the whole of Jammu and Kashmir and Ladakh, including the areas occupied by Pakistan and China). Dadra and Nagar Haveli and Daman and Diu are merged as one UT (2020). */',
         "import type { MapRegion } from '../types';", '',
         f'export const INDIA_VIEWBOX = "0 0 {fmt(IW)} {fmt(IH)}";', '',
         'export const INDIA_REGIONS: MapRegion[] = [']
for name, code, kind, capital, label, bbox, path in regions:
    lines.append('  { id: %s, name: %s, group: %s, capital: %s, label: [%s, %s], bbox: [%s], d: %s },' % (
        ts_str('IN-' + code), ts_str(name), ts_str('State' if kind == 'state' else 'Union territory'), ts_str(capital),
        label[0], label[1], ', '.join(str(v) for v in bbox), ts_str(path)))
lines.append('];\n')
write(os.path.join(ROOT, 'src/plugins/maps/data/india.ts'), '\n'.join(lines))

# ---------------------------------------------------------------- flags

ISO = '''AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'''.split()
assert len(ISO) == 249, len(ISO)
EXTRA = {'eu': 'European Union', 'un': 'United Nations', 'gb-eng': 'England', 'gb-sct': 'Scotland', 'gb-wls': 'Wales', 'gb-nir': 'Northern Ireland', 'xk': 'Kosovo', 'asean': 'ASEAN', 'arab': 'Arab League'}

flag_dir = os.path.join(SRC, 'flags/package/flags')
meta = {c['id']: c for c in countries}

def minify(svg):
    svg = re.sub(r'<\?xml[^>]*>|<!--.*?-->', '', svg, flags=re.S)
    svg = re.sub(r'>\s+<', '><', svg)
    svg = re.sub(r'\s{2,}', ' ', svg)
    if '<script' in svg.lower() or 'onload=' in svg.lower() or 'href="http' in svg.lower():
        raise SystemExit('Unexpected active content in a flag SVG')
    return svg.strip()

total = 0
for ratio in ('4x3', '1x1'):
    out_dir = os.path.join(ROOT, 'public/flags', ratio)
    os.makedirs(out_dir, exist_ok=True)
    for code in [c.lower() for c in ISO] + list(EXTRA):
        src = os.path.join(flag_dir, ratio, code + '.svg')
        svg = minify(open(src, encoding='utf-8').read())
        total += len(svg.encode())
        write(os.path.join(out_dir, code + '.svg'), svg)

lines = [HEADER, '/** ISO 3166-1 alpha-2 codes with a flag in public/flags. Names come from Intl.DisplayNames at run time; region data from Natural Earth. */', '',
         'export interface FlagCountry { code: string; a3?: string; continent?: string; subregion?: string }', '',
         'export const FLAG_COUNTRIES: FlagCountry[] = [']
for code in ISO:
    m = meta.get(code)
    if m:
        lines.append('  { code: %s, a3: %s, continent: %s, subregion: %s },' % (ts_str(code), ts_str(m['a3']), ts_str(m['continent']), ts_str(m['subregion'])))
    else:
        lines.append('  { code: %s },' % ts_str(code))
lines.append('];')
lines.append('')
lines.append('/** Flags that are not ISO 3166-1 countries (organisations, UK nations, Kosovo). */')
lines.append('export const EXTRA_FLAGS: Record<string, string> = %s;\n' % json.dumps(EXTRA, ensure_ascii=False))
write(os.path.join(ROOT, 'src/plugins/flags/countries.ts'), '\n'.join(lines))

ws = os.path.getsize(os.path.join(ROOT, 'src/plugins/maps/data/world.ts'))
ins = os.path.getsize(os.path.join(ROOT, 'src/plugins/maps/data/india.ts'))
print(f'world: {len(countries)} regions, {ws/1024:.0f} KB; india: {len(regions)} regions, {ins/1024:.0f} KB; flags: {len(ISO)+len(EXTRA)} x 2, {total/1024:.0f} KB')
missing = [c for c in ISO if c not in meta]
print('ISO codes without a world-map shape:', ' '.join(missing))
