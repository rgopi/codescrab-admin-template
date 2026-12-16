/**
 * Religion and belief symbols.
 *
 * Principles:
 * - Neutral and respectful: entries are listed alphabetically by tradition,
 *   and the order implies no ranking.
 * - Each symbol carries a label, description, usage guidance and a source.
 * - Where a tradition has no single universally accepted symbol, the entry is
 *   labelled as an associated or neutral representation, not an official emblem.
 * - Script-based sacred syllables (Om, Ik Onkar) are rendered as the real
 *   Unicode character in a system font rather than redrawn by hand.
 */
import { circle, dot, path, polygon } from '../registry/draw';
import { defineSymbols } from '../registry/types';

/** A Unicode glyph centred on the 24×24 grid, filled with currentColor. */
const glyph = (char: string, fonts: string, size = 17, y = 18) =>
  `<text x="12" y="${y}" text-anchor="middle" font-size="${size}" font-family="${fonts}" fill="currentColor" stroke="none">${char}</text>`;

const DEVANAGARI = "'Noto Sans Devanagari','Nirmala UI','Mangal','Kohinoor Devanagari',sans-serif";
const GURMUKHI = "'Noto Sans Gurmukhi','Nirmala UI','Raavi','Gurmukhi MN',sans-serif";

function wheel(spokes: number, r: number) {
  let d = '';
  for (let i = 0; i < spokes; i++) {
    const a = ((i * 360) / spokes - 90) * (Math.PI / 180);
    d += `M${(12 + 2.2 * Math.cos(a)).toFixed(2)} ${(12 + 2.2 * Math.sin(a)).toFixed(2)} ${(12 + (r + 2) * Math.cos(a)).toFixed(2)} ${(12 + (r + 2) * Math.sin(a)).toFixed(2)}`;
  }
  return circle(12, 12, r) + circle(12, 12, 2.2) + `<path d="${d}"/>`;
}

export const religionSymbols = defineSymbols('religion', [
  {
    name: 'bahai-nine-pointed-star', label: 'Nine-pointed star (Baháʼí Faith)',
    body: polygon(12, 12, 9.8, 9, -90, 6.2),
    tags: ['bahai', 'star', 'nine'],
    description: 'The nine-pointed star is the symbol most commonly used to represent the Baháʼí Faith; the number nine signifies completeness.',
    usage: 'Use to label Baháʼí content, communities or calendars. It is a common symbol rather than a formal emblem.',
    source: 'Baháʼí International Community, bahai.org (symbols and the number nine).',
  },
  {
    name: 'dharma-wheel', label: 'Dharma wheel (Buddhism)',
    body: wheel(8, 7.5),
    tags: ['buddhism', 'dharmachakra', 'eight spokes', 'wheel of dharma'],
    description: 'The Dharmachakra, an eight-spoked wheel representing the Noble Eightfold Path, is a widely recognised symbol of Buddhism.',
    usage: 'Use to label Buddhist content, events or places. Keep eight spokes. Do not use it as a generic settings or loading wheel.',
    source: 'Common iconography of the Dharmachakra (eight spokes for the Noble Eightfold Path).',
  },
  {
    name: 'christian-cross', label: 'Cross (Christianity)',
    body: path('M10.5 2.5h3v5h5v3h-5v11h-3v-11h-5v-3h5Z'),
    tags: ['christianity', 'latin cross', 'church'],
    description: 'The Latin cross, with a longer lower arm, is the most widely used symbol of Christianity across denominations.',
    usage: 'Use to label Christian content or places of worship. Do not use it as a "close" or "add" control, or in place of a medical cross.',
    source: 'Common Christian iconography (Latin cross).',
  },
  {
    name: 'om', label: 'Om (Hinduism)',
    body: glyph('ॐ', DEVANAGARI),
    tags: ['hinduism', 'aum', 'omkara', 'sacred syllable', 'devanagari'],
    description: 'Om (Aum) is a sacred syllable in Hinduism, written ॐ in Devanagari. It is also used in Jain and Buddhist traditions.',
    usage: 'Use to label Hindu content, festivals or places of worship. Rendered from the Unicode character U+0950 in a Devanagari system font, so its exact shape follows the font. Do not use it decoratively on footwear, floors or disposable items.',
    source: 'Unicode U+0950 DEVANAGARI OM.',
  },
  {
    name: 'crescent-and-star', label: 'Crescent and star (associated with Islam)',
    body: path('M15 4.2a8.5 8.5 0 1 0 0 15.6 7 7 0 1 1 0-15.6Z') + polygon(17.2, 12, 3, 5, -90, 1.3),
    tags: ['islam', 'muslim', 'hilal', 'crescent', 'moon'],
    description: 'Islam has no official symbol. The crescent and star is widely associated with Islam and appears on many flags and buildings, but some Muslims do not regard it as a religious symbol.',
    usage: 'Use with a visible text label such as "Islam" or "Mosque". Where precision matters, prefer the place-of-worship icon (mosque) with a label. Do not use it for weather or night mode.',
    source: 'Encyclopaedia Britannica, "Crescent" (history of the symbol and its association with Islam).',
  },
  {
    name: 'ahimsa-hand', label: 'Ahimsa hand (Jainism)',
    body: path('M8 13V6a1.5 1.5 0 0 1 3 0v5M11 5a1.5 1.5 0 0 1 3 0v6M14 6.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-5-3.5L4 13.5a1.5 1.5 0 0 1 2.7-1.3L8 14.5') + circle(11.5, 15.3, 2.4) + dot(11.5, 15.3, 0.7),
    tags: ['jainism', 'jain', 'ahimsa', 'non-violence', 'palm'],
    description: 'An open palm with a wheel, the part of the Jain emblem that stands for Ahimsa (non-violence). The full emblem adopted in 1975 also includes other elements.',
    usage: 'Use to label Jain content. Say "Jain symbol (Ahimsa hand)" in the visible label; it is not the complete Jain emblem.',
    source: 'Jain emblem adopted on the 2500th Nirvana anniversary of Mahavira (1974–75).',
  },
  {
    name: 'star-of-david', label: 'Star of David (Judaism)',
    body: polygon(12, 12, 9.5, 3, -90) + polygon(12, 12, 9.5, 3, 90),
    tags: ['judaism', 'jewish', 'magen david', 'hexagram'],
    description: 'The Star of David (Magen David), a hexagram of two overlapping triangles, is a widely recognised symbol of Judaism and Jewish identity.',
    usage: 'Use to label Jewish content or synagogues. Do not use it as a generic six-pointed star or rating star.',
    source: 'Common Jewish iconography (Magen David).',
  },
  {
    name: 'menorah', label: 'Menorah (Judaism)',
    body: path('M12 6v14M8 21h8M3.5 6v1.5a8.5 8.5 0 0 0 17 0V6M6.5 6v1.5a5.5 5.5 0 0 0 11 0V6M9.5 6v1.5a2.5 2.5 0 0 0 5 0V6') + dot(3.5, 4, 0.9) + dot(6.5, 4, 0.9) + dot(9.5, 4, 0.9) + dot(12, 4, 0.9) + dot(14.5, 4, 0.9) + dot(17.5, 4, 0.9) + dot(20.5, 4, 0.9),
    tags: ['judaism', 'jewish', 'lampstand', 'seven branches'],
    description: 'The seven-branched menorah, the lampstand of the ancient Temple, is one of the oldest symbols of Judaism. (The Hanukkah lamp, or hanukkiah, has nine branches.)',
    usage: 'Use to label Jewish content. Use a nine-branched form for Hanukkah specifically.',
    source: 'Exodus 25:31–40; emblem of the State of Israel uses the seven-branched form.',
  },
  {
    name: 'ik-onkar', label: 'Ik Onkar (Sikhism)',
    body: glyph('ੴ', GURMUKHI, 17, 18),
    tags: ['sikhism', 'sikh', 'ek onkar', 'gurmukhi', 'one creator'],
    description: 'Ik Onkar (ੴ), "One Creator", is the opening phrase of the Guru Granth Sahib and a central symbol of Sikhism. The Khanda is the other widely used Sikh emblem.',
    usage: 'Use to label Sikh content or gurdwaras. Rendered from the Unicode character U+0A74 in a Gurmukhi system font. Treat with respect; avoid decorative or casual placements.',
    source: 'Unicode U+0A74 GURMUKHI EK ONKAR.',
  },
  {
    name: 'torii', label: 'Torii gate (Shinto)',
    body: path('M2.5 5.5c6 1.5 13 1.5 19 0M4.5 9h15M7 6.8V21M17 6.8V21M11.5 9V7.2M12.5 9V7.2'),
    tags: ['shinto', 'shrine', 'gate', 'japan'],
    description: 'A torii is the traditional gate at the entrance to a Shinto shrine, marking the transition to sacred space.',
    usage: 'Use to label Shinto shrines or content. Japanese maps use this shape for shrines.',
    source: 'Geospatial Information Authority of Japan map symbol for Shinto shrines.',
  },
  {
    name: 'yin-yang', label: 'Taijitu / yin-yang (Taoism)',
    body: circle(12, 12, 9.5) + '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 0 1 0 19 4.75 4.75 0 0 1 0-9.5 4.75 4.75 0 0 0 0-9.5ZM12 15.45a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/>' + dot(12, 7.25, 1.3),
    tags: ['taoism', 'daoism', 'balance', 'taiji'],
    description: 'The taijitu shows yin and yang, complementary forces. It is closely associated with Taoism and with Chinese philosophy more broadly.',
    usage: 'Use to label Taoist content, or balance and harmony themes. Do not use it as a dark-mode toggle.',
    source: 'Common iconography of the taijitu.',
  },
  {
    name: 'sacred-fire', label: 'Sacred fire (Zoroastrianism)',
    body: path('M7 21h10M9 21l.8-3h4.4l.8 3M6 13.5h12l-1.5 4.5h-9Z') + path('M12 12c-2.5-.5-3.5-2.5-3-4.5.5 1 1.5 1.5 2 1.5-.5-2.5.5-4.5 2.5-6 0 2 1.5 3 2 4.5.5 2-.5 4-3.5 4.5Z'),
    tags: ['zoroastrian', 'parsi', 'atash', 'fire temple', 'agiary'],
    description: 'Fire, kept burning in a fire temple (Atash Behram or Agiary), is central to Zoroastrian worship as a symbol of purity. The Faravahar is the other widely used Zoroastrian symbol.',
    usage: 'Use with a visible label such as "Zoroastrian" or "Fire temple". Do not use it as a generic "trending" or "hot" flame.',
    source: 'Encyclopaedia Iranica, "Fire temples" and "Ātaš".',
  },
  {
    name: 'folded-hands', label: 'Folded hands (prayer, namaste)',
    body: path('M12 5v14M12 5c-1-1.5-3-1.5-3 .5V12l-3 3.5V20h4l2-2M12 5c1-1.5 3-1.5 3 .5V12l3 3.5V20h-4l-2-2M6 20H4.5M18 20h1.5'),
    tags: ['prayer', 'namaste', 'gratitude', 'greeting', 'neutral'],
    description: 'Folded or joined hands, used in many cultures for prayer, greeting (namaste) or thanks. Not tied to any single tradition.',
    usage: 'A neutral choice for prayer times, thanks or greetings, and for faiths with no single symbol. Pair with a text label.',
  },
  {
    name: 'interfaith', label: 'Interfaith (neutral)',
    body: circle(9, 9, 5) + circle(15, 9, 5) + circle(12, 14.5, 5),
    tags: ['interfaith', 'multi-faith', 'all religions', 'neutral', 'harmony'],
    description: 'Three overlapping circles as a neutral representation of several faiths together. It is not a religious symbol.',
    usage: 'Use for multi-faith rooms, interfaith events, or a "religion" filter that covers all traditions.',
  },
  {
    name: 'faith-other', label: 'Other or unlisted faith (neutral)',
    body: circle(12, 12, 9) + circle(12, 12, 3.5) + dot(12, 12, 1),
    tags: ['other religion', 'indigenous faith', 'tribal faith', 'not listed', 'neutral'],
    description: 'Neutral marker for faiths that have no single widely recognised symbol, such as many indigenous and tribal traditions (for example Sarna, Donyi-Polo or Sanamahi), or faiths not listed. It is not a religious symbol.',
    usage: 'Use with a text label naming the tradition. Never invent a symbol for a tradition that has none.',
  },
  {
    name: 'no-religion', label: 'No religion / prefer not to say (neutral)',
    body: circle(12, 12, 9) + path('M8 12h8'),
    tags: ['none', 'secular', 'atheist', 'agnostic', 'prefer not to say', 'neutral'],
    description: 'Neutral marker for "no religion" or "prefer not to say" options in forms and filters.',
    usage: 'Use in profile forms and filters. Always offer this option when asking about religion.',
  },
]);

export const placesOfWorship = defineSymbols('religion', [
  {
    name: 'place-of-worship', label: 'Place of worship (generic)',
    body: path('M3.5 21h17M5 21V11l7-6 7 6v10M10 21v-4.5a2 2 0 0 1 4 0V21M12 5V2.5'),
    tags: ['prayer hall', 'worship', 'neutral', 'religious building'],
    description: 'A neutral building outline for any place of worship.',
    usage: 'Use on maps and directories when the tradition is unknown or mixed, with a text label.',
  },
  {
    name: 'buddhist-stupa', label: 'Stupa (Buddhist)',
    body: path('M3 21h18M5 21v-2.5h14V21M6 18.5a6 6 0 0 1 12 0M10 12.5V10h4v2.5M11 10V6.5h2V10M12 6.5V3M10.5 5h3'),
    tags: ['buddhism', 'stupa', 'chaitya', 'pagoda'],
    description: 'A dome-shaped stupa with a spire, the characteristic Buddhist monument housing relics.',
    usage: 'Use to label Buddhist monasteries, stupas and viharas on maps and directories.',
  },
  {
    name: 'church', label: 'Church (Christian)',
    body: path('M3.5 21h17M6 21v-9l6-4.5 6 4.5v9M12 7.5V2.5M10.5 4h3M10 21v-4a2 2 0 0 1 4 0v4'),
    tags: ['christianity', 'chapel', 'cathedral'],
    description: 'A church with a steeple and cross.',
    usage: 'Use to label churches and chapels on maps and directories.',
  },
  {
    name: 'gurdwara', label: 'Gurdwara (Sikh)',
    body: path('M3 21h13M4.5 21v-7.5h10V21M6 13.5a3.5 3.5 0 0 1 7 0M9.5 10V8.5M8 21v-3a1.5 1.5 0 0 1 3 0v3') + path('M19.5 21V3M19.5 3.5l-3 2 3 2'),
    tags: ['sikhism', 'sikh temple', 'nishan sahib'],
    description: 'A gurdwara with its dome and the Nishan Sahib flagpole that marks every gurdwara.',
    usage: 'Use to label gurdwaras on maps and directories.',
  },
  {
    name: 'hindu-temple', label: 'Mandir (Hindu temple)',
    body: path('M3 21h18M5 21v-6h14v6M7 15l1.5-4h7L17 15M8.5 11 12 4l3.5 7M12 4V2M12 2l2 .8-2 .8M10.5 21v-3a1.5 1.5 0 0 1 3 0v3'),
    tags: ['hinduism', 'temple', 'mandir', 'shikhara'],
    description: 'A Hindu temple with a stepped shikhara (spire) and flag.',
    usage: 'Use to label Hindu temples on maps and directories.',
  },
  {
    name: 'jain-temple', label: 'Derasar (Jain temple)',
    body: path('M3 21h18M5 21v-7h14v7M5 14l2-3h10l2 3M8.5 11l1-4h5l1 4M10 7l2-3.5L14 7M9 17.5h6M12 3.5V2'),
    tags: ['jainism', 'derasar', 'basadi', 'jinalaya'],
    description: 'A Jain temple with a tiered spire.',
    usage: 'Use to label Jain temples on maps and directories.',
  },
  {
    name: 'mosque', label: 'Mosque',
    body: path('M2.5 21h19M6 21v-6.5h12V21M6.5 14.5a5.5 5.5 0 0 1 11 0M12 9V6.5M3.5 21V9.5M20.5 21V9.5M3 9.5 3.5 7.5l.5 2M20 9.5l.5-2 .5 2M10.5 21v-3a1.5 1.5 0 0 1 3 0v3'),
    tags: ['islam', 'masjid', 'minaret', 'dome'],
    description: 'A mosque with a central dome and two minarets.',
    usage: 'Preferred neutral way to label Islamic places of worship on maps and directories.',
  },
  {
    name: 'synagogue', label: 'Synagogue (Jewish)',
    body: path('M3.5 21h17M5 21V10l7-5 7 5v11M10 21v-4a2 2 0 0 1 4 0v4') + polygon(12, 11, 2.4, 3, -90) + polygon(12, 11, 2.4, 3, 90),
    tags: ['judaism', 'shul', 'temple'],
    description: 'A synagogue building marked with the Star of David.',
    usage: 'Use to label synagogues on maps and directories.',
  },
  {
    name: 'fire-temple', label: 'Fire temple (Zoroastrian)',
    body: path('M3.5 21h17M5 21v-9h14v9M4 12h16M6 12V9h12v3M9.5 21v-3.5h5V21') + path('M12 8c-1.3-.3-1.8-1.3-1.5-2.3.3.5.8.8 1 .8-.3-1.3.3-2.3 1.3-3 0 1 .8 1.5 1 2.3.2 1-.3 2-1.8 2.2Z'),
    tags: ['zoroastrian', 'parsi', 'agiary', 'atash behram'],
    description: 'A Zoroastrian fire temple (Agiary or Atash Behram) with the sacred fire.',
    usage: 'Use to label fire temples on maps and directories.',
  },
]);
