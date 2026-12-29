import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { DoubleSide, type BufferAttribute } from "three";
import { bend, CELL, COLS, HALF_H, HALF_W, ROWS, type Vec3 } from "@/lib/grid";
import Glow from "./Glow";

export type GridColors = { background: string; line: string; edge: string };

const SEGMENTS = Math.ceil(52 / CELL);

function buildGrid(depth: number) {
  const lines: number[] = [];
  const edges: number[] = [];
  const walls: number[] = [];
  const offset = depth % CELL;

  const line = (target: number[], a: Vec3, b: Vec3) =>
    target.push(...bend(...a, depth), ...bend(...b, depth));

  const wall = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => {
    for (const point of [a, b, c, a, c, d]) walls.push(...bend(...point, depth));
  };

  for (let i = 0; i < SEGMENTS; i++) {
    const near = CELL - i * CELL;
    const far = near - CELL;
    const z = far + offset;

    for (let c = 0; c <= COLS; c++) {
      const x = -HALF_W + c * CELL;
      const target = c === 0 || c === COLS ? edges : lines;
      line(target, [x, -HALF_H, near], [x, -HALF_H, far]);
      line(target, [x, HALF_H, near], [x, HALF_H, far]);
    }

    for (let r = 1; r < ROWS; r++) {
      const y = -HALF_H + r * CELL;
      line(lines, [-HALF_W, y, near], [-HALF_W, y, far]);
      line(lines, [HALF_W, y, near], [HALF_W, y, far]);
    }

    for (let c = 0; c < COLS; c++) {
      const x = -HALF_W + c * CELL;
      for (const y of [-HALF_H, HALF_H]) {
        wall([x, y, near], [x + CELL, y, near], [x + CELL, y, far], [x, y, far]);
      }
    }

    for (let r = 0; r < ROWS; r++) {
      const y = -HALF_H + r * CELL;
      for (const x of [-HALF_W, HALF_W]) {
        wall([x, y, near], [x, y + CELL, near], [x, y + CELL, far], [x, y, far]);
      }
    }

    line(lines, [-HALF_W, -HALF_H, z], [HALF_W, -HALF_H, z]);
    line(lines, [-HALF_W, HALF_H, z], [HALF_W, HALF_H, z]);
    line(lines, [-HALF_W, -HALF_H, z], [-HALF_W, HALF_H, z]);
    line(lines, [HALF_W, -HALF_H, z], [HALF_W, HALF_H, z]);
  }

  return {
    lines: new Float32Array(lines),
    edges: new Float32Array(edges),
    walls: new Float32Array(walls),
  };
}

export default function Grid({ colors, depth }: { colors: GridColors; depth: RefObject<number> }) {
  const lines = useRef<BufferAttribute>(null);
  const edges = useRef<BufferAttribute>(null);
  const walls = useRef<BufferAttribute>(null);
  const initial = useMemo(() => buildGrid(0), []);

  useFrame(() => {
    const next = buildGrid(depth.current);
    for (const [ref, data] of [
      [lines, next.lines],
      [edges, next.edges],
      [walls, next.walls],
    ] as const) {
      if (!ref.current) continue;
      ref.current.array.set(data);
      ref.current.needsUpdate = true;
    }
  });

  return (
    <>
      <Glow depth={depth} />
      <mesh frustumCulled={false} raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute ref={walls} attach="attributes-position" args={[initial.walls, 3]} />
        </bufferGeometry>
        <meshBasicMaterial
          color={colors.background}
          side={DoubleSide}
          fog={false}
          polygonOffset
          polygonOffsetFactor={2}
          polygonOffsetUnits={2}
        />
      </mesh>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute ref={lines} attach="attributes-position" args={[initial.lines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={colors.line} />
      </lineSegments>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute ref={edges} attach="attributes-position" args={[initial.edges, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={colors.edge} />
      </lineSegments>
    </>
  );
}