/** Top edge of every row, plus the full height at the end. */
export function offsets(count: number, height: number | ((index: number) => number)): (index: number) => number {
  if (typeof height === 'number') return (i) => i * height;
  const tops = new Float64Array(count + 1);
  for (let i = 0; i < count; i++) tops[i + 1] = tops[i]! + height(i);
  return (i) => tops[Math.min(count, i)]!;
}

/** First and last row (exclusive) to draw for a scroll position, with some spare rows on both sides. */
export function visibleRange(count: number, top: (i: number) => number, scroll: number, view: number, spare = 6): [from: number, to: number] {
  const rowAt = (y: number) => {
    let low = 0;
    let high = count;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (top(mid + 1) <= y) low = mid + 1;
      else high = mid;
    }
    return low;
  };
  return [Math.max(0, rowAt(scroll) - spare), Math.min(count, rowAt(scroll + view) + 1 + spare)];
}
