import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  DoubleSide,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  VideoTexture,
  type Texture,
} from "three";
import type { Item } from "@/data/projects";
import { bend, cellScale, slotPoint, slotSpan, type Surface, type Vec3 } from "@/lib/grid";
import { useGallery } from "@/store/useGallery";

const VIDEO = /\.(mp4|webm|ogg|mov)(\?.*)?$/i;
const PDF = /\.pdf$/i;
const OPEN_DURATION = 1.1;
const CLOSE_DURATION = 0.85;
const LAG = 0.18;
const LIFT = 0.45;
const BOW = 0.12;

// Keep these in step with the classes in ProjectDetails.tsx
const BREAKPOINT = 768;
const TEXT_WIDTH = 384;
const GAP = 56;
const MARGIN = 96;

const NORMALS: Record<Surface, Vec3> = {
  left: [1, 0, 0],
  right: [-1, 0, 0],
  floor: [0, 1, 0],
  ceiling: [0, -1, 0],
};

function ease(t: number) {
  return t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
}

function glide(from: Vec3, to: Vec3, normal: Vec3, a: number, b: number, d: number, p: number): Vec3 {
  const t = ease(MathUtils.clamp((p - LAG * d) / (1 - LAG), 0, 1));
  const arc = Math.sin(t * Math.PI);
  const lift = arc * LIFT * (1 - 0.6 * d);
  const bow = arc * BOW * Math.sin(a * Math.PI) * Math.sin(b * Math.PI);

  return [
    MathUtils.lerp(from[0], to[0], t) + normal[0] * lift,
    MathUtils.lerp(from[1], to[1], t) + normal[1] * lift,
    MathUtils.lerp(from[2], to[2], t) + normal[2] * lift + bow,
  ];
}

function toImage(url: string) {
  if (!PDF.test(url)) return url;
  return url.replace("/upload/", "/upload/c_limit,w_1400/").replace(PDF, ".jpg");
}

function loadMedia(url: string, onAspect: (aspect: number) => void) {
  if (!VIDEO.test(url)) {
    const texture = new TextureLoader().load(toImage(url), (loaded) => {
      const { width, height } = loaded.image as HTMLImageElement;
      onAspect(width / height);
    });
    texture.colorSpace = SRGBColorSpace;
    return { texture, dispose: () => texture.dispose() };
  }

  const video = document.createElement("video");
  video.crossOrigin = "anonymous";
  video.muted = true;
  video.loop = true;
  video.playsInline = true;

  const texture = new VideoTexture(video);
  texture.colorSpace = SRGBColorSpace;
  video.onloadedmetadata = () => onAspect(video.videoWidth / video.videoHeight);
  video.src = url;
  video.play().catch(() => {});

  return {
    texture,
    dispose: () => {
      video.onloadedmetadata = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
      texture.dispose();
    },
  };
}

export default function Panel({ item, depth }: { item: Item; depth: RefObject<number> }) {
  const mesh = useRef<Mesh>(null);
  const backing = useRef<Mesh>(null);
  const progress = useRef(0);
  const aspect = useRef(1);
  const geometry = useMemo(() => new PlaneGeometry(1, 1, 32, 32), []);
  const [texture, setTexture] = useState<Texture | null>(null);
  const theme = useGallery((s) => s.theme);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    const media = loadMedia(item.media, (value) => {
      aspect.current = value;
    });
    setTexture(media.texture);
    return media.dispose;
  }, [item.media]);

  useFrame(({ camera, size }, delta) => {
    if (!("fov" in camera) || !mesh.current || !backing.current) return;

    const { selectedId, openedId } = useGallery.getState();
    const selected = selectedId === item.id;
    const step = Math.min(delta, 0.05) / (selected ? OPEN_DURATION : CLOSE_DURATION);
    progress.current = MathUtils.clamp(progress.current + (selected ? step : -step), 0, 1);
    const p = progress.current;

    mesh.current.renderOrder = p > 0 ? 12 : 0;
    backing.current.renderOrder = p > 0 ? 11 : -1;
    for (const target of [mesh.current, backing.current]) {
      target.layers.set(p > 0 ? 1 : 0);
      (target.material as MeshBasicMaterial).depthTest = p === 0;
    }

    if (selected && p === 1 && openedId !== item.id) {
      useGallery.setState({ openedId: item.id });
    }

    const distance = 3;
    const viewH = 2 * distance * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const unit = viewH / size.height;
    const stacked = window.innerWidth < BREAKPOINT;
    const maxWidth = stacked
      ? size.width * 0.84
      : Math.min(size.width * 0.45, size.width - TEXT_WIDTH - GAP - MARGIN);
    const maxHeight = size.height * (stacked ? 0.4 : 0.65);
    const pixels = Math.min(maxWidth, maxHeight * aspect.current);
    const width = pixels * unit;
    const height = width / aspect.current;
    const gx = stacked ? 0 : (-(GAP + TEXT_WIDTH) / 2) * unit;
    const gy = stacked ? height / 2 : 0;

    if (selected) {
      document.documentElement.style.setProperty("--media-w", `${pixels}px`);
    }

    const span = slotSpan(item.slot, aspect.current);
    const slotAspect = (span[0] * cellScale(item.slot.surface)) / span[1];
    const map = (mesh.current.material as MeshBasicMaterial).map;
    if (map) {
      const t = ease(p);
      map.repeat.set(
        MathUtils.lerp(Math.min(1, slotAspect / aspect.current), 1, t),
        MathUtils.lerp(Math.min(1, aspect.current / slotAspect), 1, t),
      );
      map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) / 2);
    }

    const normal = NORMALS[item.slot.surface];
    const center = bend(...slotPoint(item.slot, 0.5, 0.5, depth.current, span), depth.current);
    const movesRight = gx > center[0];
    const movesUp = gy > center[1];

    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const a = uv.getX(i);
      const b = uv.getY(i);
      const from = bend(...slotPoint(item.slot, a, b, depth.current, span), depth.current);
      const to: Vec3 = [gx + (a - 0.5) * width, gy + (b - 0.5) * height, -distance];
      const d = ((movesRight ? 1 - a : a) + (movesUp ? 1 - b : b)) / 2;
      position.setXYZ(i, ...glide(from, to, normal, a, b, d, p));
    }
    position.needsUpdate = true;
    geometry.computeBoundingSphere();
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const { selectedId, select } = useGallery.getState();
    if (!selectedId) select(item.id);
  };

  return (
    <>
      <mesh ref={backing} geometry={geometry} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial
          color={theme === "dark" ? "#111111" : "#eeeeee"}
          side={DoubleSide}
          transparent
          depthWrite={false}
        />
      </mesh>
      <mesh
        ref={mesh}
        geometry={geometry}
        frustumCulled={false}
        onClick={onClick}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        <meshBasicMaterial
          key={texture?.uuid}
          map={texture}
          color={texture ? "#ffffff" : "#111111"}
          side={DoubleSide}
          transparent
        />
      </mesh>
    </>
  );
}