const STEPS = [1, 2, 5, 10, 20, 25, 50, 100];

/**
 * Round, evenly spaced axis ticks that cover `values`, with `pad` to spare at each end: 20, 25, 30,
 * 35, 40 rather than 22, 27, 32, 37, 40. The step grows with the range, so there are only a handful.
 * `floor` keeps the axis from going below a bound (zero, for wind).
 */
export function roundTicks(
  values: number[],
  { pad = 0, floor }: { pad?: number; floor?: number } = {},
): number[] {
  if (values.length === 0) return [];
  const low = Math.min(...values) - pad;
  const lo = floor === undefined ? low : Math.max(low, floor);
  const hi = Math.max(...values) + pad;
  const step = STEPS.find((s) => (hi - lo) / s <= 5) ?? STEPS[STEPS.length - 1];
  const start = Math.floor(lo / step) * step;
  const end = Math.max(Math.ceil(hi / step) * step, start + step);
  const ticks: number[] = [];
  for (let value = start; value <= end; value += step) ticks.push(value);
  return ticks;
}
