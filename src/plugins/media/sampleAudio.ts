/**
 * Short original tunes generated in the browser as WAV files, so the audio
 * demos need no downloads and no licences. Replace with your own file URLs.
 */

const RATE = 11025;
/** Note numbers follow MIDI: 60 is middle C, 0 is a rest. */
const TUNES = {
  morning: { beat: 0.3, notes: [60, 64, 67, 72, 71, 67, 64, 67, 65, 69, 72, 69, 67, 64, 62, 60, 60, 64, 67, 72, 74, 72, 67, 64, 65, 64, 62, 67, 60, 0, 60, 0] },
  evening: { beat: 0.42, notes: [57, 60, 64, 69, 67, 64, 60, 64, 55, 59, 62, 67, 65, 62, 59, 0, 53, 57, 60, 65, 64, 60, 57, 60, 57, 0, 57, 0] },
  steps: { beat: 0.22, notes: [62, 65, 69, 65, 74, 69, 65, 69, 60, 64, 67, 64, 72, 67, 64, 67, 58, 62, 65, 62, 70, 65, 62, 65, 57, 61, 64, 61, 69, 64, 61, 64, 62, 0, 62, 0] },
};
export type TuneName = keyof typeof TUNES;

const cache = new Map<TuneName, string>();

/** Object URL of a generated tune. Created once per tune and kept for the life of the page. */
export function tuneUrl(name: TuneName): string {
  const hit = cache.get(name);
  if (hit) return hit;
  const { beat, notes } = TUNES[name];
  const samples = Math.floor(RATE * beat * notes.length);
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true); // 8-bit
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) {
    const t = i / RATE;
    const n = Math.floor(t / beat);
    const local = t - n * beat;
    const note = notes[n]!;
    const f = 440 * 2 ** ((note - 69) / 12);
    // A soft bell: quick attack, slow fade, one quiet overtone.
    const env = note ? Math.min(1, local * 80) * Math.exp(-local * 5) : 0;
    view.setUint8(44 + i, 128 + Math.round(60 * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t))));
  }
  const url = URL.createObjectURL(new Blob([view.buffer], { type: 'audio/wav' }));
  cache.set(name, url);
  return url;
}
