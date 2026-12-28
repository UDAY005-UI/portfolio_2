export type Surface = "left" | "right" | "floor" | "ceiling";
export type Slot = { surface: Surface; col: number; row: number };
export type Vec3 = [number, number, number];

export const CELL = 2;
export const COLS = 5;
export const ROWS = 3;
export const HALF_W = (COLS * CELL) / 2;
export const HALF_H = (ROWS * CELL) / 2;

export const fx = { twist: 0 };

export function bend(x: number, y: number, z: number, depth: number): Vec3 {
  const d = z * z;
  const bx = x + d * 0.006 * Math.cos(depth * 0.03);
  const by = y - d * 0.0015;

  if (fx.twist === 0) return [bx, by, z];

  const far = Math.max(0, -z);
  const angle = fx.twist * (far * 0.12 + depth * 0.15);
  const pinch = 1 - fx.twist * Math.min(far / 45, 1) * 0.85;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return [(bx * cos - by * sin) * pinch, (bx * sin + by * cos) * pinch, z];
}

export function slotCenterZ({ row }: Slot) {
  return -(row + 0.5) * CELL;
}

export function slotPoint({ surface, col, row }: Slot, a: number, b: number, depth: number): Vec3 {
  const near = -row * CELL + depth;
  const far = near - CELL;
  const x = -HALF_W + (col + a) * CELL;
  const inset = 0.02;

  if (surface === "floor") return [x, -HALF_H + inset, near - b * CELL];
  if (surface === "ceiling") return [x, HALF_H - inset, far + b * CELL];

  const y = -HALF_H + (col + b) * CELL;
  if (surface === "left") return [-HALF_W + inset, y, near - a * CELL];
  return [HALF_W - inset, y, far + a * CELL];
}