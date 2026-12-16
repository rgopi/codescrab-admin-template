/** Same projections as tools/geo/build.py, so markers given in longitude and latitude line up with the shapes. */

const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796;
const M = Math.sqrt(3) / 2;
const rad = (d: number) => (d * Math.PI) / 180;

function equalEarth(lon: number, lat: number): [number, number] {
  const p = Math.asin(M * Math.sin(rad(lat)));
  const p2 = p * p;
  const p6 = p2 * p2 * p2;
  return [(rad(lon) * Math.cos(p)) / (M * (A1 + 3 * A2 * p2 + p6 * (7 * A3 + 9 * A4 * p2))), p * (A1 + A2 * p2 + p6 * (A3 + A4 * p2))];
}
const XMAX = equalEarth(180, 0)[0];
const YMAX = equalEarth(0, 90)[1];
const SCALE = 1000 / (2 * XMAX);

/** Longitude/latitude to world-map units (Equal Earth, 1000 wide). */
export function projectWorld(lon: number, lat: number): [number, number] {
  const [x, y] = equalEarth(lon, lat);
  return [(x + XMAX) * SCALE, (YMAX - y) * SCALE];
}

const LAT0 = rad(22);
const LON_MIN = 68, LON_MAX = 97.5, LAT_MAX = 37.2;
const ISC = 600 / ((LON_MAX - LON_MIN) * Math.cos(LAT0));

/** Longitude/latitude to India-map units (600 wide). */
export function projectIndia(lon: number, lat: number): [number, number] {
  return [(lon - LON_MIN) * Math.cos(LAT0) * ISC, (LAT_MAX - lat) * ISC];
}
