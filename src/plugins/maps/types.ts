export interface MapRegion {
  /** ISO 3166-1 alpha-2 for countries, ISO 3166-2 (e.g. IN-MH) for Indian states and UTs. */
  id: string;
  a3?: string;
  name: string;
  /** Continent for countries; "State" or "Union territory" for India. */
  group?: string;
  subgroup?: string;
  capital?: string;
  /** Label point in map units (centre of the largest part). */
  label: [number, number];
  /** [minX, minY, maxX, maxY] in map units. */
  bbox: number[];
  /** SVG path data. */
  d: string;
}
