import { contrast, over, parseColor, themeIds, themeTokens } from './css.ts';
import { TEXT_PAIRS, UI_PAIRS } from './contrast-pairs.ts';

/** Every checked pair for every theme and mode, with its ratio. */
export function contrastReport() {
  const rows: { theme: string; mode: string; fg: string; bg: string; ratio: number; min: number; note?: string }[] = [];
  for (const theme of themeIds())
    for (const mode of ['light', 'dark'] as const) {
      const t = themeTokens(theme, mode);
      const surface = parseColor(t['--color-surface']!)!;
      for (const [fg, bg, min] of [...TEXT_PAIRS, ...UI_PAIRS]) {
        const f = parseColor(t[`--color-${fg}`] ?? '');
        const b = parseColor(t[`--color-${bg}`] ?? '');
        if (!f || !b) { rows.push({ theme, mode, fg, bg, ratio: 0, min, note: `unreadable: ${t[`--color-${fg}`]} / ${t[`--color-${bg}`]}` }); continue; }
        const base = over(b, surface);
        rows.push({ theme, mode, fg, bg, ratio: contrast(over(f, base), base), min });
      }
    }
  return rows;
}
