/**
 * Builds email HTML that works in mail programs: tables, inline styles and no
 * scripts. Mail programs do not know the theme tokens, so colours are plain
 * hex values here.
 */
export type EmailBlock =
  | { type: 'heading'; text: string }
  | { type: 'text'; text: string }
  | { type: 'button'; text: string; url: string }
  | { type: 'code'; text: string }
  | { type: 'rows'; rows: [label: string, value: string][] }
  | { type: 'items'; items: { name: string; note?: string; amount: string }[]; totals: [label: string, value: string][] }
  | { type: 'note'; text: string }
  | { type: 'line' };

export interface EmailDesign {
  /** Buttons and the top bar, as #rrggbb. */
  color: string;
  brand: string;
  logo?: string;
  address: string;
  footer: string;
}
export interface EmailTemplate {
  subject: string;
  /** Short text next to the subject in the inbox. */
  preview: string;
  blocks: EmailBlock[];
}
export type EmailValues = Record<string, string>;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Puts values in for {{name}}. Unknown names stay visible, so a mistake is easy to spot. */
export const fill = (text: string, values: EmailValues) => text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (all, key: string) => (Object.hasOwn(values, key) ? values[key]! : all));
/** Names used in a template that have no value. */
export const missingValues = (t: EmailTemplate, values: EmailValues) => [...new Set([...JSON.stringify(t).matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map((m) => m[1]!))].filter((k) => !Object.hasOwn(values, k));

const safeColor = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#2563eb');
/** Black or white, whichever reads better on the colour. */
export function textOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(safeColor(color).slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (light + 0.05) >= (light + 0.05) / 0.05 ? '#ffffff' : '#000000';
}
const safeUrl = (u: string) => (/^(https?:|mailto:|tel:|upi:)/i.test(u) ? u : '#');

export function emailHtml(t: EmailTemplate, design: EmailDesign, values: EmailValues): string {
  const v = (s: string) => esc(fill(s, values)).replace(/\n/g, '<br>');
  const color = safeColor(design.color);
  const font = 'font-family:Arial,Helvetica,sans-serif;';
  const p = `${font}font-size:16px;line-height:24px;color:#374151;margin:0 0 16px;`;
  const cell = `${font}font-size:15px;line-height:22px;padding:8px 0;border-bottom:1px solid #e5e7eb;`;
  const pair = ([k, x]: [string, string], last = false) => `<tr><td style="${cell}color:#6b7280;">${v(k)}</td><td align="right" style="${cell}color:#111827;font-weight:${last ? 'bold' : 'normal'};">${v(x)}</td></tr>`;
  const table = (rows: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">${rows}</table>`;
  const block = (b: EmailBlock): string => {
    switch (b.type) {
      case 'heading':
        return `<h1 style="${font}font-size:24px;line-height:32px;color:#111827;margin:0 0 16px;">${v(b.text)}</h1>`;
      case 'text':
        return `<p style="${p}">${v(b.text)}</p>`;
      case 'button':
        return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td bgcolor="${color}" style="border-radius:6px;"><a href="${esc(safeUrl(fill(b.url, values)))}" style="${font}display:inline-block;padding:12px 24px;font-size:16px;font-weight:bold;color:${textOn(color)};text-decoration:none;">${v(b.text)}</a></td></tr></table>`;
      case 'code':
        return `<p style="font-family:Consolas,monospace;font-size:30px;letter-spacing:8px;font-weight:bold;color:#111827;background:#f3f4f6;border-radius:6px;padding:16px;text-align:center;margin:0 0 20px;">${v(b.text)}</p>`;
      case 'rows':
        return table(b.rows.map((r) => pair(r)).join(''));
      case 'items':
        return table(b.items.map((i) => `<tr><td style="${cell}color:#111827;">${v(i.name)}${i.note ? `<br><span style="font-size:13px;color:#6b7280;">${v(i.note)}</span>` : ''}</td><td align="right" valign="top" style="${cell}color:#111827;">${v(i.amount)}</td></tr>`).join('') + b.totals.map((r, i) => pair(r, i === b.totals.length - 1)).join(''));
      case 'note':
        return `<p style="${font}font-size:13px;line-height:20px;color:#6b7280;margin:0 0 16px;">${v(b.text)}</p>`;
      case 'line':
        return '<hr style="border:0;border-top:1px solid #e5e7eb;margin:24px 0;">';
    }
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${v(t.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;">
<div style="display:none;max-height:0;overflow:hidden;">${v(t.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f3f4f6"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden;">
<tr><td bgcolor="${color}" style="height:6px;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:24px 32px 0;${font}font-size:18px;font-weight:bold;color:#111827;">${design.logo ? `<img src="${esc(design.logo)}" width="32" height="32" alt="" style="vertical-align:middle;margin-right:10px;">` : ''}${v(design.brand)}</td></tr>
<tr><td style="padding:24px 32px 16px;">
${t.blocks.map(block).join('\n')}
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;"><tr><td align="center" style="${font}font-size:12px;line-height:18px;color:#4b5563;padding:16px 32px;">${v(design.footer)}<br>${v(design.address)}</td></tr></table>
</td></tr></table>
</body>
</html>`;
}

/** Plain text version. Send it with the HTML, so every mail program can show the message. */
export function emailText(t: EmailTemplate, design: EmailDesign, values: EmailValues): string {
  const v = (s: string) => fill(s, values);
  const lines = t.blocks.map((b) => {
    switch (b.type) {
      case 'button':
        return `${v(b.text)}: ${v(b.url)}`;
      case 'rows':
        return b.rows.map(([k, x]) => `${v(k)}: ${v(x)}`).join('\n');
      case 'items':
        return [...b.items.map((i) => `${v(i.name)}${i.note ? ` (${v(i.note)})` : ''}: ${v(i.amount)}`), ...b.totals.map(([k, x]) => `${v(k)}: ${v(x)}`)].join('\n');
      case 'line':
        return '---';
      default:
        return v(b.text);
    }
  });
  return [...lines, '---', v(design.footer), v(design.address)].join('\n\n');
}
