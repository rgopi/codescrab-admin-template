/**
 * India pack: rupee symbol and finance glyphs, national symbols, transport,
 * postal and public-service icons, culture and heritage.
 * Maps and full-colour flags are a separate asset collection (not UI glyphs).
 */
import { circle, corner, dot, path, polygon, rect, solid } from '../registry/draw';
import { defineIcons, defineSymbols } from '../registry/types';

/** ₹ drawn on the grid: two bars, a bowl and the diagonal leg. */
const rupee = (s = 1, dx = 0, dy = 0) => {
  const p = (x: number, y: number) => `${+(dx + x * s).toFixed(2)} ${+(dy + y * s).toFixed(2)}`;
  return `<path d="M${p(7, 4)}H${+(dx + 17 * s).toFixed(2)}M${p(7, 8.5)}H${+(dx + 17 * s).toFixed(2)}M${p(7, 4)}h${+(3.5 * s).toFixed(2)}a${+(4.25 * s).toFixed(2)} ${+(4.25 * s).toFixed(2)} 0 0 1 0 ${+(8.5 * s).toFixed(2)}H${+(dx + 7 * s).toFixed(2)}L${p(15, 20.5)}"/>`;
};
const smallRupee = rupee(0.55, 6.6, 6.6);

/** Ashoka Chakra: 24 equally spaced spokes, as on the national flag. */
function chakra(cx: number, cy: number, r: number) {
  let spokes = '';
  for (let i = 0; i < 24; i++) {
    const a = (i * 15 * Math.PI) / 180;
    const x1 = cx + r * 0.18 * Math.cos(a), y1 = cy + r * 0.18 * Math.sin(a);
    const x2 = cx + r * Math.cos(a), y2 = cy + r * Math.sin(a);
    spokes += `M${x1.toFixed(2)} ${y1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  return circle(cx, cy, r) + circle(cx, cy, r * 0.18) + `<path d="${spokes}" stroke-width="${r > 6 ? 0.8 : 0.6}"/>`;
}

export const rupeeIcons = defineIcons('india-finance', [
  ['rupee', rupee(), ['inr', '₹', 'indian rupee', 'currency', 'money']],
  ['rupee-symbol', '<path d="M6 3h12v2.2h-3.6c.8.7 1.3 1.6 1.5 2.5H18v2.2h-2.1c-.4 2.6-2.5 4.5-5.4 4.8L17 21h-3.1l-6.2-6.6v-2h2.2c1.7 0 2.9-.9 3.2-2.5H6V7.7h6.8c-.4-1-1.4-1.6-2.8-1.6H6Z"/>', ['₹ solid', 'inr glyph', 'currency sign'], 'fill'],
  ['rupee-circle', circle(12, 12, 9.5) + smallRupee, ['inr', 'payment', 'amount']],
  ['rupee-square', rect(3, 3, 18, 18, 3) + smallRupee, ['inr', 'price', 'amount']],
  ['rupee-note', rect(2, 6, 20, 12, 1.5) + circle(17.5, 12, 1.8) + rupee(0.42, 4.3, 7) + path('M2 9h1.5M2 15h1.5'), ['banknote', 'cash', 'currency note']],
  ['rupee-coin', circle(12, 12, 9.5) + circle(12, 12, 7) + rupee(0.45, 6.6, 6.6), ['coin', 'change', 'inr coin']],
  ['rupee-coins', circle(9, 9, 6) + circle(15.5, 15.5, 6) + rupee(0.3, 12, 12), ['coins', 'savings', 'cash']],
  ['rupee-wallet', path('M4 7.5h14.5a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13A1.5 1.5 0 0 1 4 18.5V6a1.5 1.5 0 0 1 1.5-1.5H17v3') + rupee(0.35, 9.5, 8.5), ['wallet', 'balance', 'paytm style wallet']],
  ['rupee-send', circle(9, 12, 6.5) + rupee(0.38, 4.4, 7.4) + path('M17 12h5M19.5 9.5 22 12l-2.5 2.5'), ['pay', 'transfer', 'send money']],
  ['rupee-receive', circle(15, 12, 6.5) + rupee(0.38, 10.4, 7.4) + path('M2 12h5M4.5 9.5 7 12l-2.5 2.5'), ['receive money', 'collect', 'credit']],
  ['rupee-refund', path('M4 12a8 8 0 1 0 2.3-5.7L4 8.5M4 4v4.5h4.5') + rupee(0.38, 7.4, 7.4), ['refund', 'cashback', 'return money']],
  ['rupee-trend-up', path('M3.5 20.5h17') + path('m4 16 5-5 3.5 3.5L20 7') + rupee(0.3, 3, 2), ['returns', 'profit', 'growth']],
  ['rupee-trend-down', path('M3.5 20.5h17') + path('m4 8 5 5 3.5-3.5L20 17') + rupee(0.3, 14, 2), ['loss', 'decline']],
  ['rupee-tag', path('M3.5 12.5 12 4h7.5v7.5L11 20a1.5 1.5 0 0 1-2.1 0l-5.4-5.4a1.5 1.5 0 0 1 0-2.1Z') + dot(16, 8, 1.2) + rupee(0.32, 7.6, 8.4), ['price tag', 'mrp', 'cost']],
  ['rupee-invoice', path('M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21Z') + rupee(0.42, 6.9, 5.6), ['bill', 'invoice', 'gst bill']],
  ['rupee-bank', path('M3 9.5 12 4l9 5.5M4.5 9.5h15M5.5 18.5V12M9.5 18.5V12M14.5 18.5V12M18.5 18.5V12M3 21h18') , ['bank', 'savings account', 'branch']],
  ['rupee-search', circle(10.5, 10.5, 7) + path('m15.5 15.5 5 5') + rupee(0.38, 5.9, 5.9), ['find payment', 'transaction search']],
  ['rupee-lock', rect(4, 10, 16, 11, 2) + path('M7.5 10V7a4.5 4.5 0 0 1 9 0v3') + rupee(0.32, 8.2, 10.6), ['secure payment', 'locked funds', 'escrow']],
  ['rupee-calendar', rect(3.5, 5, 17, 15.5, 2) + path('M3.5 10h17M8 3v4M16 3v4') + rupee(0.36, 7.7, 9.6), ['emi', 'due date', 'monthly payment']],
  ['rupee-percent', circle(12, 12, 9.5) + path('m15.5 19 4-6') + rupee(0.4, 4.3, 5.2) + dot(15.6, 13.6, 0.8) + dot(19.4, 18.4, 0.8), ['interest', 'gst rate', 'discount']],
  ['rupee-hand', path('M3 13.5h3.5l3.5 2.5h3a1.5 1.5 0 0 1 0 3H10M6.5 21H3v-7.5M13 18.5h4l3-3a1.4 1.4 0 0 0-2-2l-2.5 2.5') + circle(14, 7, 4.5) + rupee(0.27, 10.8, 3.8), ['donation', 'payment received', 'salary']],
  ['rupee-qr', rect(3, 3, 7, 7, 1) + rect(3, 14, 7, 7, 1) + rect(14, 3, 7, 7, 1) + path('M14 14h2.5M14 17h1') + rupee(0.36, 12.2, 11.8), ['scan to pay', 'upi qr', 'payment qr']],
  ['upi-payment', rect(6, 2.5, 12, 19, 2.5) + path('M10.5 18.5h3') + rupee(0.36, 7.7, 5.6), ['upi', 'mobile payment', 'phone pay']],
  ['gst', path('M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21Z') + path('M10.5 8.5a1.8 1.8 0 1 0 0 2.8V10H9.6M13.5 8.5h3M15 8.5v4') + path('M8 15h8'), ['goods and services tax', 'tax invoice', 'gstin']],
  ['tds', rect(4, 3, 16, 18, 2) + path('M7.5 8h3M9 8v5M12.5 8v5h1a2.5 2.5 0 0 0 0-5ZM8 16.5h8'), ['tax deducted at source', 'tax']],
  ['income-tax', rect(4, 3, 16, 18, 2) + path('M8 7.5h8M8 11h3') + rupee(0.36, 9, 8.6), ['itr', 'tax return', 'tax filing']],
  ['pan-card', rect(2.5, 5, 19, 14, 2) + circle(7.5, 11, 2) + path('M4.8 16a2.8 2.8 0 0 1 5.4 0M12.5 9h6M12.5 12h6M12.5 15h3.5'), ['permanent account number', 'tax id', 'kyc']],
  ['kyc', rect(2.5, 5, 19, 14, 2) + circle(8, 11, 2) + path('M5.3 16a2.8 2.8 0 0 1 5.4 0M13 10h5M13 13h3') + corner.check, ['know your customer', 'verification', 'identity check']],
  ['emi', circle(12, 12, 9.5) + path('M12 2.5V12l6.5 6.5') + rupee(0.3, 4.2, 9), ['instalment', 'loan repayment']],
  ['gold-savings', path('M3 19 5.5 13h6l2.5 6ZM10 19l2.5-6h6l2.5 6ZM6.5 13 9 7h6l2.5 6'), ['gold', 'bullion', 'investment']],
  ['fixed-deposit', rect(3, 6, 18, 13, 2) + path('M3 10h18') + rupee(0.36, 6.2, 9.8) + path('M15 14.5h3'), ['fd', 'term deposit', 'savings']],
  ['mutual-fund', circle(12, 12, 9.5) + path('M12 2.5V12h9.5M12 12l-6.7 6.7'), ['sip', 'portfolio', 'investment']],
  ['sensex', path('M3.5 3.5v17h17') + path('M7 16v-4M10 16V8M13 16v-6M16 16V6M19 16v-3') + path('m6.5 8.5 4-3 3 2 5-4'), ['stock market', 'nifty', 'index']],
]);

/** Indian national symbols. Monochrome UI glyphs; the colour flag lives in the flag collection. */
export const nationalSymbols = defineSymbols('india', [
  {
    name: 'ashoka-chakra', label: 'Ashoka Chakra', body: chakra(12, 12, 9.5),
    tags: ['dharma chakra', 'wheel', 'national emblem', '24 spokes', 'flag wheel'],
    description: 'Navy-blue wheel with 24 spokes at the centre of the Indian national flag, taken from the Lion Capital of Ashoka at Sarnath.',
    usage: 'Use for India or national themes. Keep 24 spokes; do not rotate it, add text inside it, or use it as a loading spinner. Use it with respect.',
    source: 'Flag Code of India, 2002; Bureau of Indian Standards IS 1 (flag specification).',
  },
  {
    name: 'india-flag', label: 'Indian flag (monochrome)', body: path('M4 2.5v19') + rect(4, 4, 16, 10.67, 0.5) + path('M4 7.56h16M4 11.11h16') + circle(12, 9.33, 1.4),
    tags: ['tiranga', 'tricolour', 'national flag', 'india'],
    description: 'Outline glyph of the national flag: three equal horizontal bands in a 3:2 ratio with the chakra in the centre band.',
    usage: 'Use as a small monochrome marker (language, region, "Made in India"). For the coloured flag use the flag component. Never draw it upside down or on clothing below the waist, in line with the Flag Code.',
    source: 'Flag Code of India, 2002 (proportions 3:2, equal bands, chakra in navy blue).',
  },
  {
    name: 'lotus', label: 'Lotus (national flower)', body: path('M12 19.5c-2.5-2-3.5-5-3.5-8.5 0-2.5 1.5-5 3.5-6.5 2 1.5 3.5 4 3.5 6.5 0 3.5-1 6.5-3.5 8.5ZM12 19.5c-3.5.5-7-1-8.5-5 1.5-.8 3.5-.8 5.2.2M12 19.5c3.5.5 7-1 8.5-5-1.5-.8-3.5-.8-5.2.2M4 20.5h16'),
    tags: ['flower', 'kamal', 'national flower', 'purity'],
    description: 'The lotus (Nelumbo nucifera) is the national flower of India and a common motif in Indian art.',
    usage: 'Suitable for wellness, culture, heritage and festive themes.',
  },
  {
    name: 'peacock', label: 'Peacock (national bird)', body: path('M8.5 20.5c-1.5-3-1-6 1-8.5l.5-4a2 2 0 0 1 3.5-1l-1.5 1.5.5 3c2.5 1 4 3.5 4 6.5') + dot(12.4, 7.2, 0.7) + path('M10.5 5 9.5 2.5M12 4.5V2M13.5 5.2l1.2-2.3') + path('M16 14c2-1 4-.5 5.5 1M16.5 17c2.5 0 4 .5 5 2M14.5 11.5c1.5-2 3.5-3 6-2.5') + circle(20.5, 15.3, 0.9) + circle(21.2, 19.2, 0.9) + circle(20.5, 9.1, 0.9),
    tags: ['mor', 'bird', 'national bird', 'feathers'],
    description: 'The Indian peafowl (Pavo cristatus) is the national bird of India.',
    usage: 'Use for nature, culture and festive themes.',
  },
  {
    name: 'banyan-tree', label: 'Banyan tree (national tree)', body: path('M12 21V12M12 15l-3.5-3M12 14l3-2.5M7 21v-6M17 21v-6M4 21h16') + path('M5 12a4 4 0 0 1 1-7.5A5 5 0 0 1 15 3.5a4.5 4.5 0 0 1 4 8.5Z'),
    tags: ['bargad', 'tree', 'national tree', 'aerial roots'],
    description: 'The banyan (Ficus benghalensis), with aerial prop roots, is the national tree of India.',
    usage: 'Use for environment, heritage, longevity and community themes.',
  },
  {
    name: 'mango', label: 'Mango (national fruit)', body: path('M8 7.5c-3 2-4 6-2.5 9.5 1.5 3.5 6 4.5 9.5 2.5S19.5 13 18 9.5 12 5 8 7.5Z') + path('M11 6.5c0-2 1-3.5 3-4M14 4.5c1.5-1 3.5-1 5 0-1.5 1.5-3.5 1.5-5 0Z'),
    tags: ['aam', 'fruit', 'national fruit', 'summer'],
    description: 'The mango is the national fruit of India.',
    usage: 'Use for food, grocery, agriculture and summer themes.',
  },
  {
    name: 'tiger', label: 'Bengal tiger (national animal)', body: path('M5 9 4 4.5 8 7a9 9 0 0 1 8 0l4-2.5-1 4.5c1 1.5 1.5 3.5 1.5 5.5 0 4-3.5 6.5-8.5 6.5S3.5 18.5 3.5 14.5c0-2 .5-4 1.5-5.5Z') + dot(9, 12.5, 0.9) + dot(15, 12.5, 0.9) + path('M11 16h2l-1 1.2ZM12 17.2v1.3M12 8v2.5M9.5 8.5l.5 1.5M14.5 8.5l-.5 1.5M4 14h2.5M17.5 14H20'),
    tags: ['bagh', 'big cat', 'national animal', 'wildlife', 'project tiger'],
    description: 'The Royal Bengal tiger (Panthera tigris tigris) is the national animal of India.',
    usage: 'Use for wildlife, conservation and strength themes.',
  },
]);

export const indiaPublicIcons = defineIcons('india', [
  ['auto-rickshaw', path('M3 17.5V10a5 5 0 0 1 5-5h6.5l3 5.5H21v7h-2') + path('M3 17.5h2M9 17.5h7M10.5 5v5.5H3.5M14.5 5l1.5 5.5') + circle(7, 17.5, 2) + circle(17.5, 17.5, 2), ['tuk tuk', 'three wheeler', 'auto', 'tempo']],
  ['cycle-rickshaw', circle(5, 17.5, 3) + circle(18.5, 17.5, 3) + path('M5 17.5 8 11h4l3 6.5M8 11l-.5-2.5H6M15 17.5 17 10V5.5a2 2 0 0 0-2-2h-2.5a2 2 0 0 0-2 2V10h8.5'), ['rickshaw', 'pedicab']],
  ['bullock-cart', circle(15.5, 16, 4) + path('M15.5 12v8M11.5 16h8M2 12.5h17v-3H2ZM2 12.5h-.5') + path('M3 9.5V6h11v3.5'), ['bail gadi', 'village transport', 'rural']],
  ['goods-carrier', path('M2.5 6.5h12v10h-12ZM14.5 9.5H18l3 3.5v3.5h-6.5') + circle(6, 17.5, 1.8) + circle(17.5, 17.5, 1.8) + path('M2.5 4.5h12'), ['lorry', 'truck', 'tempo', 'mini truck']],
  ['indian-railways-train', rect(5, 2.5, 14, 15, 3) + path('M5 9.5h14M9 5.5h6M8 21l2-3.5M16 21l-2-3.5M6.5 21h11') + circle(9, 13.5, 1.2) + circle(15, 13.5, 1.2), ['railway', 'express train', 'irctc', 'local train']],
  ['railway-ticket', path('M3 7.5h18v3a2 2 0 0 0 0 3v3H3v-3a2 2 0 0 0 0-3Z') + rect(6, 10, 4, 4, 0.5) + path('M12.5 10.5h5M12.5 13.5h3.5'), ['pnr', 'train ticket', 'reservation']],
  ['railway-platform', path('M2.5 14.5h19M2.5 18h19M5 18v3M19 18v3M7 14.5V6h10v8.5M7 9h10'), ['station', 'platform']],
  ['india-post-box', path('M7 9a5 5 0 0 1 10 0v12H7ZM5.5 21h13M7 9h10M9.5 12h5') + path('M12 15.5v3'), ['pillar box', 'post box', 'letter box', 'dak']],
  ['speed-post', rect(6, 6, 15.5, 12, 1.5) + path('m6.5 7 7.25 5.5L21 7M1.5 9.5h3M2.5 12.5h2M1 15.5h3.5'), ['express mail', 'courier', 'india post']],
  ['pin-code', path('M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z') + path('M10 7l-.7 5.5M13.5 7l-.7 5.5M8.5 8.7h6.5M8.2 10.8h6.5'), ['postal code', 'zip code', 'pincode']],
  ['postcard', rect(2.5, 5, 19, 14, 1.5) + path('M12 7.5v9M5 9h4.5M5 12h4.5M5 15h3') + rect(15.5, 7.5, 3.5, 4, 0.5) + path('M14.5 14h5M14.5 16.5h5'), ['post card', 'letter', 'mail']],
  ['money-order', rect(3, 4, 18, 16, 1.5) + path('M3 9h18M6.5 13h5M6.5 16h3.5') + rupee(0.3, 12.6, 10.3), ['remittance', 'postal order']],
  ['voter-ink', path('M9 21v-8.5M9 12.5V4.5a1.5 1.5 0 0 1 3 0V11M12 10a1.5 1.5 0 0 1 3 0v1.5M15 11a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-5 5h-1.5a5 5 0 0 1-4.3-2.5L5 14a1.4 1.4 0 0 1 2.4-1.5L9 15') + solid('M9.6 6.5h1.8v2.2H9.6Z'), ['indelible ink', 'voted', 'election', 'finger']],
  ['evm', rect(5, 2.5, 14, 19, 2) + path('M8 6h5M8 10h5M8 14h5M8 18h5') + circle(16, 6, 0.9) + circle(16, 10, 0.9) + circle(16, 14, 0.9) + circle(16, 18, 0.9), ['electronic voting machine', 'ballot unit', 'election']],
  ['ballot-box', rect(4, 10, 16, 11, 1.5) + path('M8 10V4h8v6M10 7h4M2.5 10h19'), ['vote', 'election', 'poll']],
  ['lpg-cylinder', path('M8 8.5a4 4 0 0 1 8 0V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2ZM10 4.5V2.5h4v2M8 12h8M8 16h8'), ['gas cylinder', 'cooking gas', 'lpg']],
  ['hand-pump', path('M9 21V9h4v12M7 21h8M9 9V6h4v3M13 10.5h3.5v3M13 6.5 20 3.5M7.5 21v-3H4.5') , ['water pump', 'village water', 'borewell']],
  ['ration-card', rect(3.5, 3, 17, 18, 2) + path('M7 7.5h10M7 11h4') + path('M14 12.5h3.5v5H14ZM7 14.5h4M7 17.5h4'), ['pds', 'food card', 'public distribution']],
  ['government-building', path('M3 20.5h18M4.5 20.5v-8h15v8M3.5 12.5h17M8 9a4 4 0 0 1 8 0v3.5H8ZM12 5V2.5M12 2.5h2.5v1.5H12M7.5 15.5v2.5M12 15.5v2.5M16.5 15.5v2.5'), ['sarkari office', 'secretariat', 'public office', 'dome']],
  ['emergency-112', rect(3, 4, 18, 16, 2) + path('M6.5 9.5 8 8.5v7M11.5 9.5l1.5-1v7M15.5 10a1.75 1.75 0 0 1 3.4.6c0 1.6-3.4 2.6-3.4 4.9h3.4'), ['emergency number', 'helpline', 'police fire ambulance']],
  ['police-cap', path('M3 12.5c0-4 4-7 9-7s9 3 9 7ZM3 12.5h18l-1.5 3h-15ZM10.5 9h3') + polygon(12, 9, 1.4, 6), ['police', 'law enforcement', 'constable']],
  ['court', path('M3 20.5h18M4.5 20.5v-1.5h15v1.5M5.5 19V10.5M9.5 19V10.5M14.5 19V10.5M18.5 19V10.5M3 10.5h18L12 4Z'), ['judiciary', 'justice', 'high court']],
  ['panchayat', circle(12, 6, 2) + circle(6, 9.5, 1.8) + circle(18, 9.5, 1.8) + path('M8.5 14.5a3.5 3.5 0 0 1 7 0M3 17a3 3 0 0 1 6 0M15 17a3 3 0 0 1 6 0M3 20.5h18'), ['village council', 'gram sabha', 'local government']],
  ['farmer', circle(12, 7, 3) + path('M7 7.5c1-4 9-4 10 0M5.5 21a6.5 6.5 0 0 1 13 0M19.5 4v17M17.5 4h4'), ['kisan', 'agriculture', 'krishi']],
  ['tractor', circle(7, 16, 4.5) + circle(18.5, 17.5, 2.5) + path('M7 11.5V5h5l1.5 6.5H19a2 2 0 0 1 2 2v1.5M11.5 16H16M8 5H5.5') , ['farming', 'agriculture', 'kisan']],
  ['wheat', path('M12 21V7M12 11c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4ZM12 15c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4ZM12 7c-1.2-1-1.2-3 0-4.5 1.2 1.5 1.2 3.5 0 4.5Z'), ['grain', 'crop', 'harvest', 'gehun']],
  ['ambulance-108', path('M2.5 7.5h11V17h-11ZM13.5 10.5h4l3.5 3.5v3h-7.5') + circle(6.5, 18, 1.8) + circle(17, 18, 1.8) + path('M8 9.5v4M6 11.5h4M15 4.5h4'), ['emergency ambulance', '108', 'medical emergency']],
  ['fire-brigade', path('M2.5 8.5h12V17h-12ZM14.5 11h3.5l3 3v3h-6.5M3 6.5l11-2') + circle(6.5, 18, 1.8) + circle(17.5, 18, 1.8) + path('M4 11h3.5'), ['fire engine', 'fire service', '101']],
  ['aadhaar-style-id', rect(2.5, 5, 19, 14, 2) + circle(7.5, 11, 2) + path('M4.8 16a2.8 2.8 0 0 1 5.4 0M12.5 9.5h6M12.5 12.5h6M12.5 15.5h3') + path('M14 6.5h4.5'), ['identity card', 'resident id', 'uid', 'national id']],
  ['passport-india', rect(5, 2.5, 14, 19, 2) + chakra(12, 10, 3.2) + path('M9 17.5h6'), ['passport', 'travel document']],
  ['metro-card', rect(2.5, 6, 19, 12, 2) + path('M6 10h4.5M6 13.5h3') + path('M15 9.5a3.5 3.5 0 0 1 0 5M17 8a5.5 5.5 0 0 1 0 8'), ['smart card', 'transit card', 'ncmc']],
  ['toll-plaza', path('M3 20.5h18M5 20.5V9h4v11.5M15 20.5V9h4v11.5M3.5 9h17L18 5H6ZM9 13.5h6') , ['fastag', 'toll', 'highway toll']],
]);

export const indiaCultureIcons = defineIcons('india-culture', [
  ['diya', path('M3 12.5h18c-.5 4-4.5 6.5-9 6.5s-8.5-2.5-9-6.5ZM9 21h6M12 19v2') + path('M12 10c-1.5-1.5-1.5-3.5 0-6.5 1.5 3 1.5 5 0 6.5Z'), ['lamp', 'deepam', 'oil lamp', 'diwali']],
  ['rangoli', polygon(12, 12, 9, 8, -90, 5) + circle(12, 12, 3) + dot(12, 12, 1) , ['kolam', 'floor art', 'festival pattern']],
  ['kolam', dot(6, 6, 0.9) + dot(12, 6, 0.9) + dot(18, 6, 0.9) + dot(6, 12, 0.9) + dot(18, 12, 0.9) + dot(6, 18, 0.9) + dot(12, 18, 0.9) + dot(18, 18, 0.9) + dot(12, 12, 0.9) + path('M9 3c2 2 4 2 6 0M21 9c-2 2-2 4 0 6M15 21c-2-2-4-2-6 0M3 15c2-2 2-4 0-6M9 9c2 2 4 2 6 0s2 4 0 6-4 2-6 0-2-4 0-6Z'), ['dot pattern', 'muggu', 'rangoli']],
  ['toran', path('M2.5 4.5h19') + path('M4 4.5v3l1.5 2 1.5-2v-3M9 4.5v3l1.5 2 1.5-2v-3M14 4.5v3l1.5 2 1.5-2v-3M19 4.5v3l1.5 2') + path('M3 4.5c3 5 15 5 18 0'), ['door garland', 'bandhanwar', 'decoration']],
  ['marigold-garland', circle(5, 7, 2) + circle(8, 11.5, 2) + circle(12, 13.5, 2) + circle(16, 11.5, 2) + circle(19, 7, 2) + path('M12 15.5V20M11 20h2'), ['mala', 'genda', 'flowers', 'festival']],
  ['kandil-lantern', path('M12 2.5v2.5M7 8l5-3 5 3v6l-5 3-5-3ZM7 8h10M7 14h10M9 17v3M12 17v4M15 17v3'), ['akash kandil', 'lantern', 'diwali']],
  ['kite', path('M12 2.5 19 10l-7 7.5L5 10ZM5 10h14M12 2.5v15M12 17.5c-1 1.5 0 2.5 1 2.5s1.5 1 1 2'), ['patang', 'makar sankranti', 'uttarayan']],
  ['tabla', '<ellipse cx="7" cy="8" rx="4" ry="1.5"/>' + path('M3 8c0 5 1.5 9 4 9s4-4 4-9') + '<ellipse cx="17" cy="10" rx="4" ry="1.5"/>' + path('M13 10c-.5 4 0 9 4 9s4.5-5 4-9') , ['percussion', 'drum', 'indian classical music']],
  ['sitar', circle(17.5, 17.5, 4) + path('m4 4 11 11M3 5.5l1.5-1.5M5.5 8 7 6.5M8 10.5 9.5 9') + circle(6, 6, 1.4), ['string instrument', 'indian classical music']],
  ['dhol', rect(4, 6, 16, 12, 6) + path('M9 6v12M15 6v12M9 6l6 12M15 6 9 18') , ['drum', 'bhangra', 'celebration']],
  ['shehnai', path('M4 20 15 9M15 9l2-2M17 7l3-3') + path('M2.5 18.5a2.5 2.5 0 0 0 3 3') + dot(9, 15, 0.7) + dot(11, 13, 0.7) + dot(13, 11, 0.7), ['wind instrument', 'wedding music']],
  ['mehndi-hand', path('M8 13V6a1.5 1.5 0 0 1 3 0v5M11 5a1.5 1.5 0 0 1 3 0v6M14 6.5a1.5 1.5 0 0 1 3 0V14a6.5 6.5 0 0 1-6.5 6.5A6 6 0 0 1 5 16l-1.5-3a1.5 1.5 0 0 1 2.6-1.5L8 14') + circle(12.5, 15.5, 1.8) + dot(12.5, 15.5, 0.6), ['henna', 'wedding', 'festival']],
  ['turban', path('M4 15c0-5 3.5-9 8-9s8 4 8 9ZM4 15h16v2.5H4ZM8 7.5c2 2 3 5 3 7.5M12 6c1.5 2.5 4 5 8 6') + dot(12, 9.5, 0.9), ['pagdi', 'safa', 'headwear', 'wedding']],
  ['saree', path('M9 3.5h6l1 4-3 13.5H7l2.5-11ZM9 3.5 7.5 7.5l2 2.5M15 7.5l4 5-2 8.5') , ['sari', 'ethnic wear', 'drape']],
  ['kurta', path('M9 3.5h6l4.5 3-1.5 4-2-1V21H8V9.5l-2 1-1.5-4ZM12 3.5v5M10.5 6h3') , ['ethnic wear', 'tunic', 'clothing']],
  ['bangles', circle(12, 12, 8) + circle(12, 12, 6) + circle(12, 12, 4.2), ['churi', 'jewellery', 'bracelet']],
  ['jhumka', circle(12, 4, 1.5) + path('M12 5.5v2M7 13a5 5 0 0 1 10 0ZM7 13h10') + dot(8, 15.5, 0.8) + dot(10.7, 16.5, 0.8) + dot(13.3, 16.5, 0.8) + dot(16, 15.5, 0.8) + path('M12 13v6') + dot(12, 20, 0.9), ['earring', 'jewellery', 'traditional']],
  ['temple-bell', path('M12 2.5v2M7 16.5V11a5 5 0 0 1 10 0v5.5l1.5 2h-13ZM12 18.5v2') + circle(12, 20.5, 1) + path('M9 4.5h6'), ['ghanta', 'bell', 'aarti']],
  ['conch-shell', path('M5 15c0-6 4-11 10-11 2 0 3.5 1.5 3.5 3.5 0 3-3 4-3 7a5 5 0 0 1-5 5H6.5L4 21Z') + path('M9 11c1.5-2 3.5-3 6-2.5M8.5 15c2-1 4-1.5 6.5-1'), ['shankh', 'shell', 'ceremony']],
  ['thali', circle(12, 12, 9.5) + circle(8, 9, 2.3) + circle(15.5, 8.5, 2.3) + circle(16, 15, 2.3) + path('M6 14.5c1.5 2.5 4 3 6 2'), ['meal plate', 'indian meal', 'katori']],
  ['samosa', path('M12 3.5 21 19.5H3Z') + path('M7 13l2 2M11 9.5l2 2M14 14l2 2') , ['snack', 'street food']],
  ['jalebi', path('M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 1 1 15 9a4.5 4.5 0 1 1-4.5 7.5A6 6 0 1 1 18 8'), ['sweet', 'mithai', 'dessert']],
  ['laddoo', circle(8, 15, 4.5) + circle(16, 15, 4.5) + circle(12, 8, 4.5) + dot(7, 14, 0.6) + dot(9.5, 16, 0.6) + dot(15, 14.5, 0.6) + dot(17, 16.5, 0.6) + dot(11, 7, 0.6) + dot(13.5, 9, 0.6), ['sweet', 'mithai', 'festival sweet']],
  ['dosa', path('M2.5 17.5 21.5 8a2 2 0 0 1 0 3.5L4.5 20a1.5 1.5 0 0 1-2-2.5Z') + '<ellipse cx="17" cy="18" rx="3.5" ry="1.8"/>' + path('M6.5 16.5l2-1M11 14l2-1'), ['south indian', 'breakfast', 'tiffin']],
  ['chai-glass', path('M6.5 5h11l-1.5 15.5H8ZM7.3 10h9.4M10 2.5c-.5.8.5 1.5 0 2.3M14 2.5c-.5.8.5 1.5 0 2.3'), ['cutting chai', 'tea', 'tapri']],
  ['coconut', circle(12, 12, 8.5) + dot(9.5, 9.5, 0.9) + dot(12, 8.5, 0.9) + dot(11, 11.5, 0.9) + path('M5 15c2 1 4 1 6 0'), ['nariyal', 'offering', 'tropical']],
  ['elephant', path('M18.5 19.5v-6a6 6 0 0 0-6-6H9a5.5 5.5 0 0 0-5.5 5.5v7M3.5 13a3 3 0 0 1-1-2.5M8 19.5v-4M13.5 19.5v-4M18.5 13.5c1.5 0 2.5 1 2.5 2.5v3.5h-1.5') + path('M10.5 7.5a3.5 3.5 0 0 0-1 4.5') + dot(15.5, 11, 0.8), ['haathi', 'wildlife', 'festival']],
  ['camel', path('M3.5 20.5v-6l2.5-4 3-4 2.5 4 2.5-3 3 3.5.5-3 2 .5 1 2.5h-1.5l-.5 3-1.5 2v5M6.5 20.5V16M13 20.5V16M16 20.5V16'), ['oont', 'desert', 'rajasthan']],
  ['cow', path('M5 8.5h11l3 2.5v4h-2v5M5 8.5v12M8 20.5v-5M14 20.5v-5M5 8.5 3.5 6.5M5 8.5l2-2M16 8.5l1.5-3M19 15h2a1 1 0 0 0 0-2h-1') + dot(17.5, 10.8, 0.7), ['gaay', 'cattle', 'dairy', 'agriculture']],
  ['taj-mahal', path('M2.5 21h19M4 21V9.5M20 21V9.5M3.5 9.5h1M19.5 9.5h1M7 21v-8h10v8M7 13a5 5 0 0 1 10 0M12 8V5.5M10.5 21v-4a1.5 1.5 0 0 1 3 0v4M8.5 13V11M15.5 13V11'), ['agra', 'monument', 'heritage', 'unesco']],
  ['india-gate', path('M3 21h18M5 21V6h14v15M9.5 21v-8a2.5 2.5 0 0 1 5 0v8M4 6h16M5.5 3.5h13V6'), ['delhi', 'war memorial', 'monument']],
  ['qutub-minar', path('M9 21l1.5-17h3L15 21M7 21h10M9.6 15h4.8M10.1 10h3.8M10.4 6h3.2M12 4V2.5'), ['delhi', 'minaret', 'heritage', 'unesco']],
  ['charminar', path('M3 21h18M4 21V5M20 21V5M3.2 5h1.6M19.2 5h1.6M4 9h16M7.5 21v-6a4.5 4.5 0 0 1 9 0v6M8 5.5V9M16 5.5V9M12 9V6'), ['hyderabad', 'monument', 'heritage']],
  ['gateway-of-india', path('M2.5 21h19M4 21V8h16v13M9 21v-7a3 3 0 0 1 6 0v7M3 8h18M5 8V5.5M19 8V5.5M9.5 8V5.5M14.5 8V5.5M4.5 5.5h1M18.5 5.5h1M9 5.5h1M14 5.5h1'), ['mumbai', 'monument', 'arch']],
  ['lotus-pattern', path('M12 20c-3-2.5-4.5-6-4.5-9.5S9.5 4.5 12 3c2.5 1.5 4.5 4 4.5 7.5S15 17.5 12 20ZM12 20c-4 0-8-2.5-9.5-7 2.5-1 5-.5 7 1M12 20c4 0 8-2.5 9.5-7-2.5-1-5-.5-7 1') , ['motif', 'design', 'kamal']],
  ['paisley', path('M15 3c-5 0-9 4-9 9 0 4.5 3 8.5 7 8.5a4.5 4.5 0 0 0 1.5-8.7A5 5 0 0 1 15 3Z') + path('M13 16a2 2 0 1 0-2-3.5') + dot(12.2, 14.2, 0.7), ['mango motif', 'kalka', 'textile pattern']],
  ['cricket-stumps', path('M7 21V6M12 21V6M17 21V6M6 6h6.5M11.5 6H18M4 21h16') + circle(19, 16, 1.6), ['wicket', 'cricket', 'bails']],
  ['kabaddi', circle(7, 5, 2) + path('M7 7.5v6l-3 7.5M7 13.5l3.5 7.5M3.5 10 7 9l3.5 2.5h3') + circle(17, 7, 2) + path('M17 9.5v5l2.5 6.5M17 14.5l-3 6.5M20.5 12 17 11'), ['sport', 'raid', 'traditional sport']],
]);
