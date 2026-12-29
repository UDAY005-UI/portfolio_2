export type Surface = "left" | "right" | "floor" | "ceiling";
export type Slot = { surface: Surface; col: number; row: number };
export type Vec3 = [number, number, number];
export type Span = [number, number];

export const CELL = 0.625;
export const COLS = 16;
export const ROWS = 10;
export const HALF_W = (COLS * CELL) / 2;
export const HALF_H = (ROWS * CELL) / 2;

const SPAN = 4;
const LONG_SIDES = [4, 5, 6];
const FIRST_ROW = 6;
const SPACING = 2;
const ROW_LENGTH = 2;
const SLOT_COLS = 5;
const SLOT_ROWS = 3;

export const fx = { twist: 0, width: 1 };

const isFlat = (surface: Surface) => surface === "floor" || surface === "ceiling";

function startRow(row: number) {
  return Math.round(((FIRST_ROW + (row - FIRST_ROW) * SPACING) * ROW_LENGTH) / CELL);
}

function startCol({ surface, col }: Slot, [w, h]: Span) {
  const flat = isFlat(surface);
  const slots = flat ? SLOT_COLS : SLOT_ROWS;
  const free = flat ? COLS - w : ROWS - h;
  return Math.round((col / (slots - 1)) * free);
}

export function cellScale(surface: Surface) {
  return isFlat(surface) ? fx.width : 1;
}

export function slotSpan({ surface }: Slot, aspect: number): Span {
  const ratio = aspect / cellScale(surface);
  let best: Span = [SPAN, SPAN];
  let error = Infinity;

  for (const long of LONG_SIDES) {
    const short = Math.max(2, Math.round(long / Math.max(ratio, 1 / ratio)));
    const span: Span = ratio >= 1 ? [long, short] : [short, long];
    const next = Math.abs(Math.log(span[0] / span[1] / ratio));
    if (next < error - 0.001) {
      best = span;
      error = next;
    }
  }

  return best;
}

export function bend(x: number, y: number, z: number, depth: number): Vec3 {
  const d = z * z;
  const bx = x * fx.width + d * 0.006 * Math.cos(depth * 0.03);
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
  return -(startRow(row) + SPAN / 2) * CELL;
}

export function slotPoint(slot: Slot, a: number, b: number, depth: number, span: Span): Vec3 {
  const { surface } = slot;
  const width = span[0] * CELL;
  const height = span[1] * CELL;
  const near = -startRow(slot.row) * CELL + depth;
  const col = startCol(slot, span);
  const x = -HALF_W + col * CELL + a * width;
  const inset = 0.02;

  if (surface === "floor") return [x, -HALF_H + inset, near - b * height];
  if (surface === "ceiling") return [x, HALF_H - inset, near - height + b * height];

  const y = -HALF_H + col * CELL + b * height;
  if (surface === "left") return [-HALF_W + inset, y, near - a * width];
  return [HALF_W - inset, y, near - width + a * width];
}