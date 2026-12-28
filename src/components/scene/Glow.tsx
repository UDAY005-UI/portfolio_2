import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { AdditiveBlending, CanvasTexture, Group } from "three";
import { bend } from "@/lib/grid";
import { useGallery } from "@/store/useGallery";

const DISTANCE = 46;
const LIT_LINES = "#333333";

const LAYERS = [
  { width: 34, height: 24, opacity: 0.14 },
  { width: 70, height: 48, opacity: 0.08 },
];

function createGlow() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);

  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const alpha = (1 - t * t) ** 2;
    gradient.addColorStop(t, `rgba(255,255,255,${alpha})`);
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

export default function Glow({ depth }: { depth: RefObject<number> }) {
  const group = useRef<Group>(null);
  const theme = useGallery((s) => s.theme);
  const texture = useMemo(() => createGlow(), []);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ scene }) => {
    if (!group.current) return;

    group.current.position.set(...bend(0, 0, -DISTANCE, depth.current));

    if (theme === "dark") scene.fog?.color.set(LIT_LINES);
  });

  return (
    <group ref={group} visible={theme === "dark"}>
      {LAYERS.map((layer) => (
        <sprite key={layer.width} scale={[layer.width, layer.height, 1]} renderOrder={10}>
          <spriteMaterial
            map={texture}
            opacity={layer.opacity}
            blending={AdditiveBlending}
            transparent
            depthTest={false}
            depthWrite={false}
            fog={false}
          />
        </sprite>
      ))}
    </group>
  );
}