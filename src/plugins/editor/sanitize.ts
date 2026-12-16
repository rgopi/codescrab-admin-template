/**
 * Allow-list HTML sanitizer for editor content (paste and output).
 * Keeps basic formatting, safe links and text alignment; drops scripts,
 * event handlers, styles, classes, iframes and anything else.
 */

const ALLOWED = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'DEL', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE', 'A', 'HR', 'SUB', 'SUP', 'MARK']);
/** Unwrapped (children kept) instead of removed. */
const UNWRAP = new Set(['SPAN', 'FONT', 'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'MAIN', 'H5', 'H6', 'TBODY', 'THEAD', 'TABLE', 'TR', 'TD', 'TH', 'LABEL', 'SMALL', 'BIG', 'CENTER']);
const RENAME: Record<string, string> = { H1: 'h2', B: 'strong', I: 'em', STRIKE: 's', DEL: 's', DIV: 'p' };
const ALIGN = /^text-align:\s*(left|right|center|justify|start|end);?$/i;

export function isSafeUrl(url: string) {
  const u = url.trim();
  return /^(https?:|mailto:|tel:|\/|#)/i.test(u) && !/^javascript:/i.test(u);
}

function clean(node: Node, doc: Document): Node[] {
  if (node.nodeType === Node.TEXT_NODE) return [doc.createTextNode(node.textContent ?? '')];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const el = node as Element;
  const tag = el.tagName;
  const kids = () => [...el.childNodes].flatMap((c) => clean(c, doc));
  if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'svg', 'SVG', 'MATH', 'NOSCRIPT', 'META', 'LINK', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'FORM'].includes(tag)) return [];
  // Block-level divs become paragraphs when they hold inline content only.
  if (tag === 'DIV' && ![...el.children].some((c) => /^(P|DIV|UL|OL|H\d|BLOCKQUOTE|PRE|TABLE)$/.test(c.tagName))) {
    const p = doc.createElement('p');
    p.append(...kids());
    const align = el.getAttribute('style')?.match(/text-align:\s*(left|right|center|justify)/i);
    if (align) p.setAttribute('style', `text-align: ${align[1]}`);
    return [p];
  }
  if (UNWRAP.has(tag)) return kids();
  if (!ALLOWED.has(tag) && !RENAME[tag]) return kids();
  const out = doc.createElement(RENAME[tag] ?? tag.toLowerCase());
  if (tag === 'A') {
    const href = el.getAttribute('href') ?? '';
    if (!isSafeUrl(href)) return kids();
    out.setAttribute('href', href);
    if (/^https?:/i.test(href)) {
      out.setAttribute('target', '_blank');
      out.setAttribute('rel', 'noopener noreferrer nofollow');
    }
  }
  const style = el.getAttribute('style')?.trim();
  if (style && ALIGN.test(style) && /^(P|H2|H3|H4|LI|BLOCKQUOTE|H1)$/.test(tag)) out.setAttribute('style', style.replace(/;$/, ''));
  out.append(...kids());
  return [out];
}

export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const target = document.implementation.createHTMLDocument('');
  const wrap = target.createElement('div');
  wrap.append(...[...doc.body.childNodes].flatMap((n) => clean(n, target)));
  return wrap.innerHTML;
}

/** Escapes plain text and turns blank-line separated blocks into paragraphs. */
export function textToHtml(text: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text
    .split(/\n{2,}/)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.innerText ?? doc.body.textContent ?? '';
}
