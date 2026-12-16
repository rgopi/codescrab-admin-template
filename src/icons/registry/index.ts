/**
 * Central icon registry: one lookup for every icon in the library.
 * Category files register their arrays here.
 */
import type { IconDefinition } from './types';

export type { IconDefinition, IconStyle } from './types';

/**
 * Every exported array in every category file is registered automatically,
 * so adding an icon means adding one line to a category file.
 */
const modules = import.meta.glob<Record<string, unknown>>('../categories/*.ts', { eager: true });

export const ALL_ICONS: IconDefinition[] = Object.keys(modules)
  .sort()
  .flatMap((file) => Object.values(modules[file]!).filter(Array.isArray).flat() as IconDefinition[]);

const byName = new Map<string, IconDefinition>();
for (const icon of ALL_ICONS) {
  if (import.meta.env.DEV && byName.has(icon.name)) console.warn(`[icons] duplicate icon name "${icon.name}"`);
  byName.set(icon.name, icon);
}

export function getIcon(name: string): IconDefinition | undefined {
  return byName.get(name);
}

export function hasIcon(name: string): boolean {
  return byName.has(name);
}
