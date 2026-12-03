export type ImagePoint = { x: number; y: number };
export type BikeDetection = { left: number; top: number; right: number; bottom: number; score: number };

const SIDE = 416;
const STRIDES = [8, 16, 32];
const VALUES_PER_CELL = 85;
const BICYCLE = 1;
const MIN_SCORE = 0.42;

export function findBicycle(
  grids: readonly ArrayLike<number>[]
): BikeDetection | null {
  if (grids.length !== STRIDES.length) return null;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  let winner: BikeDetection | null = null;
  for (const [head, stride] of STRIDES.entries()) {
    const columns = SIDE / stride;
    const output = grids[head];
    if (output.length !== columns * columns * VALUES_PER_CELL) return null;
    for (let y = 0; y < columns; y++) {
      for (let x = 0; x < columns; x++) {
        const i = (y * columns + x) * VALUES_PER_CELL;
        const score = output[i + 4] * output[i + 5 + BICYCLE];
        if (!Number.isFinite(score) || score < MIN_SCORE || (winner && score <= winner.score)) continue;
        const cx = (x + output[i]) * stride;
        const cy = (y + output[i + 1]) * stride;
        const width = Math.exp(output[i + 2]) * stride;
        const height = Math.exp(output[i + 3]) * stride;
        if (![cx, cy, width, height].every(Number.isFinite) || score > 1) continue;
        const left = clamp((cx - width / 2) / SIDE);
        const top = clamp((cy - height / 2) / SIDE);
        const right = clamp((cx + width / 2) / SIDE);
        const bottom = clamp((cy + height / 2) / SIDE);
        if (right - left >= 0.12 && bottom - top >= 0.1) winner = { left, top, right, bottom, score };
      }
    }
  }
  return winner;
}
