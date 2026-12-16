import { contrastReport } from './contrast-report.ts';
const rows = contrastReport();
const bad = rows.filter((r) => r.ratio < r.min);
for (const r of bad) console.log(`${r.theme.padEnd(15)} ${r.mode.padEnd(5)} ${(r.fg + ' on ' + r.bg).padEnd(40)} ${r.ratio.toFixed(2)} < ${r.min}${r.note ? ' ' + r.note : ''}`);
console.log(`${bad.length} of ${rows.length} pairs below the minimum`);
