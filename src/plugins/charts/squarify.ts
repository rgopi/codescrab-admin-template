export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Treemap layout: areas match the values and tiles stay as square as they can. Values must be sorted, largest first. */
export function squarify(values: number[], { x, y, w, h }: Rect): Rect[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (!total || w <= 0 || h <= 0) return values.map(() => ({ x, y, w: 0, h: 0 }));
  const area = values.map((v) => (v / total) * w * h);
  const out: Rect[] = [];
  /** Worst side ratio when these tiles share one row along `side`. */
  const worst = (row: number[], side: number) => {
    const sum = row.reduce((a, b) => a + b, 0);
    return Math.max((side * side * Math.max(...row)) / (sum * sum), (sum * sum) / (side * side * Math.min(...row)));
  };
  for (let i = 0; i < area.length; ) {
    const side = Math.min(w, h);
    const row = [area[i]!];
    while (i + row.length < area.length && area[i + row.length]! > 0 && worst([...row, area[i + row.length]!], side) <= worst(row, side)) row.push(area[i + row.length]!);
    if (!row[0]) {
      out.push({ x, y, w: 0, h: 0 });
      i++;
      continue;
    }
    const sum = row.reduce((a, b) => a + b, 0);
    const thick = sum / side;
    let at = 0;
    for (const a of row) {
      const length = a / thick;
      out.push(w >= h ? { x, y: y + at, w: thick, h: length } : { x: x + at, y, w: length, h: thick });
      at += length;
    }
    if (w >= h) {
      x += thick;
      w -= thick;
    } else {
      y += thick;
      h -= thick;
    }
    i += row.length;
  }
  return out;
}
