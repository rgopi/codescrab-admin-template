import type { ReactNode } from 'react';

export interface DocExample {
  title: string;
  description?: string;
  /** Live preview. */
  render: () => ReactNode;
  /** TSX shown in the code tab (keep it in sync with render). */
  code: string;
  /** Skip the static HTML tab (for components that only exist after interaction). */
  noHtml?: boolean;
}

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export type ControlValue = string | boolean | number;

export type PlaygroundControl =
  | { name: string; label?: string; type: 'select'; options: string[]; default: string }
  | { name: string; label?: string; type: 'boolean'; default: boolean }
  | { name: string; label?: string; type: 'text'; default: string }
  | { name: string; label?: string; type: 'number'; default: number; min?: number; max?: number; step?: number };

export interface Playground {
  controls: PlaygroundControl[];
  render: (v: Record<string, ControlValue>) => ReactNode;
  code: (v: Record<string, ControlValue>) => string;
}

export interface ComponentDoc {
  slug: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  /** Import line shown at the top of the page. */
  importCode: string;
  examples: DocExample[];
  props?: PropRow[];
  playground?: Playground;
  /** Methods, events or helpers (plugins). */
  api?: PropRow[];
  /** Path of the source file, shown under the import. */
  source?: string;
  /** Accessibility notes. */
  a11y?: string[];
  keywords?: string[];
}

/** Builds a JSX attribute string from playground values, skipping defaults. */
export function jsxProps(values: Record<string, ControlValue>, defaults: Record<string, ControlValue>, skip: string[] = []): string {
  const parts: string[] = [];
  for (const [k, v] of Object.entries(values)) {
    if (skip.includes(k) || v === defaults[k]) continue;
    if (v === true) parts.push(k);
    else if (v === false) parts.push(`${k}={false}`);
    else if (typeof v === 'number') parts.push(`${k}={${v}}`);
    else parts.push(`${k}="${v}"`);
  }
  return parts.length ? ' ' + parts.join(' ') : '';
}
