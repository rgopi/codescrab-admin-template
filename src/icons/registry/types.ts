/**
 * Icon data model. Every icon is drawn on a 24×24 grid. `body` holds the SVG
 * inner markup; the <Icon> component supplies the <svg> wrapper, size,
 * currentColor and accessibility attributes.
 */
export type IconStyle = 'stroke' | 'fill';

export interface IconDefinition {
  /** kebab-case unique name, e.g. "shopping-cart". */
  name: string;
  /** Category id, see categories/index.ts. */
  category: string;
  /** Extra search keywords. */
  tags?: string[];
  /** stroke: drawn with stroke="currentColor"; fill: drawn with fill="currentColor". */
  style?: IconStyle;
  body: string;
  /** Extra documentation, used by symbol sets such as religion and India. */
  meta?: SymbolMeta;
}

/** Label, description and usage guidance for culturally significant symbols. */
export interface SymbolMeta {
  /** Human-readable name shown in the explorer, e.g. "Dharma wheel". */
  label: string;
  /** What the symbol is and who uses it. */
  description: string;
  /** How and where it is appropriate to use it in a product. */
  usage: string;
  /** Reference for the form that was drawn. */
  source?: string;
}

/** Helper for category files: `icon('home', 'M3 10 12 3l9 7v10H3Z', ['house'])`. */
export function defineIcons(category: string, list: [name: string, body: string, tags?: string[], style?: IconStyle][]) {
  return list.map(([name, body, tags, style]): IconDefinition => ({
    name,
    category,
    tags,
    style: style ?? 'stroke',
    // A bare path string becomes a single <path d="...">.
    body: body.trim().startsWith('<') ? body : `<path d="${body}"/>`,
  }));
}

/** Helper for symbol sets that need a label, description and usage notes. */
export function defineSymbols(
  category: string,
  list: (SymbolMeta & { name: string; body: string; tags?: string[]; style?: IconStyle })[],
) {
  return list.map(({ name, body, tags, style, ...meta }): IconDefinition => ({
    name,
    category,
    tags: [meta.label.toLowerCase(), ...(tags ?? [])],
    style: style ?? 'stroke',
    body: body.trim().startsWith('<') ? body : `<path d="${body}"/>`,
    meta,
  }));
}
