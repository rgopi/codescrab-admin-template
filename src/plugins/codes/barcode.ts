/** Barcode encoders: Code 128, EAN-13 and UPC-A. Each returns bar and space widths, starting with a bar. */

export type BarcodeFormat = 'code128' | 'ean13' | 'upca';

export interface EncodedBarcode {
  /** Dark (1) and light (0) modules from start to end. */
  modules: string;
  /** Text printed under the bars. */
  text: string;
}

/** Widths of the 107 Code 128 symbols; 103 to 105 are the starts and 106 the stop. */
export const CODE128 =
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');

const widthsToModules = (widths: string) => [...widths].map((w, i) => (i % 2 ? '0' : '1').repeat(Number(w))).join('');

/** Symbol values with start, check and stop. Runs of digits use set C, which holds two digits in one symbol. */
export function code128Values(text: string): number[] {
  if (!text) throw new Error('Enter the text for the barcode.');
  if (!/^[\x20-\x7e]+$/.test(text)) throw new Error('Code 128 takes English letters, digits and common symbols only.');
  if (text.length > 80) throw new Error('Use 80 characters or fewer, so a scanner can still read the bars.');
  const digitsAt = (i: number) => text.slice(i).match(/^\d*/)![0].length;
  const values: number[] = [];
  let setC = digitsAt(0) >= 4 || (text.length === 2 && digitsAt(0) === 2);
  values.push(setC ? 105 : 104);
  for (let i = 0; i < text.length; ) {
    const digits = digitsAt(i);
    if (setC) {
      if (digits >= 2) {
        values.push(Number(text.slice(i, i + 2)));
        i += 2;
      } else {
        values.push(100);
        setC = false;
      }
    } else if (digits >= 6 || (digits >= 4 && i + digits === text.length)) {
      // An odd digit goes out in set B first, so pairs line up.
      if (digits % 2) values.push(text.charCodeAt(i++) - 32);
      values.push(99);
      setC = true;
    } else values.push(text.charCodeAt(i++) - 32);
  }
  const check = values.reduce((sum, v, i) => sum + v * Math.max(1, i), 0) % 103;
  return [...values, check, 106];
}

/** Last digit of an EAN or UPC number, from the digits before it. */
export function eanCheckDigit(digits: string): number {
  const sum = [...digits].reverse().reduce((n, d, i) => n + Number(d) * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10;
}

const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const invert = (s: string) => s.replace(/./g, (c) => (c === '1' ? '0' : '1'));
const reverse = (s: string) => [...s].reverse().join('');

function ean13(digits: string): string {
  const parity = EAN_PARITY[Number(digits[0])]!;
  const right = (d: string) => invert(EAN_L[Number(d)]!);
  const left = [...digits.slice(1, 7)].map((d, i) => (parity[i] === 'L' ? EAN_L[Number(d)]! : reverse(right(d)))).join('');
  return `101${left}01010${[...digits.slice(7)].map(right).join('')}101`;
}

/** Encodes a value; throws a message to show when the value does not fit the format. */
export function encodeBarcode(value: string, format: BarcodeFormat = 'code128'): EncodedBarcode {
  if (format === 'code128') return { modules: code128Values(value).map((v) => widthsToModules(CODE128[v]!)).join(''), text: value };
  const length = format === 'ean13' ? 13 : 12;
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits) || (digits.length !== length && digits.length !== length - 1)) throw new Error(`Enter ${length - 1} digits. The check digit is added for you.`);
  const body = digits.slice(0, length - 1);
  const check = eanCheckDigit(body);
  if (digits.length === length && Number(digits[length - 1]) !== check) throw new Error(`The last digit should be ${check}. Check the number.`);
  const full = `${body}${check}`;
  return { modules: ean13(format === 'upca' ? `0${full}` : full), text: full };
}
