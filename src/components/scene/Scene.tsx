"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { MathUtils } from "three";
import { items } from "@/data/projects";
import { fx, slotCenterZ } from "@/lib/grid";
import { END_PX, FINALE_PX, PX_PER_UNIT } from "@/lib/scroll";
import { useGallery } from "@/store/useGallery";
import Backdrop from "./Backdrop";
import Grid from "./Grid";
import Panel from "./Panel";

const VORTEX_END = 0.65;
const FINALE_SMOOTHING = 5;
const BLEND_PX = 600;
const BLEND_START = END_PX - BLEND_PX;
const BLEND_END = END_PX + BLEND_PX;

function getDepth(scroll: number) {
  if (scroll <= BLEND_START) return scroll / PX_PER_UNIT;
  const x = Math.min(scroll, BLEND_END) - BLEND_START;
  return (BLEND_START + x - (x * x) / (4 * BLEND_PX)) / PX_PER_UNIT;
}

function Rig({ depth }: { depth: RefObject<number> }) {
  const progress = useRef(0);

  useFrame(({ camera, size }, delta) => {
    fx.width = MathUtils.clamp((size.width / size.height) * 0.95, 0.55, 1);

    const scroll = window.scrollY;
    const goal = MathUtils.clamp((scroll - BLEND_START) / (FINALE_PX + BLEND_PX), 0, 1);
    progress.current = MathUtils.damp(progress.current, goal, FINALE_SMOOTHING, Math.min(delta, 0.05));
    if (Math.abs(goal - progress.current) < 0.001) progress.current = goal;
    depth.current = getDepth(scroll);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    fx.twist = reduced ? 0 : MathUtils.smoothstep(progress.current, 0, VORTEX_END);
    const reveal = MathUtils.smootherstep(progress.current, VORTEX_END, 1);
    document.documentElement.style.setProperty("--reveal", reveal.toFixed(4));

    if ("fov" in camera) {
      camera.fov = 75 + fx.twist * 45;
      camera.updateProjectionMatrix();
    }

    const next = items.find((item) => slotCenterZ(item.slot) + depth.current < -2);
    const activeId = next?.id ?? null;
    const atEnd = scroll > END_PX;
    const ended = reveal > 0;
    const state = useGallery.getState();

    if (state.activeId !== activeId || state.atEnd !== atEnd || state.ended !== ended) {
      useGallery.setState({ activeId, atEnd, ended });
    }
  });

  return null;
}

export default function Scene() {
  const theme = useGallery((s) => s.theme);
  const selectedId = useGallery((s) => s.selectedId);
  const [colors, setColors] = useState({
    background: "#000000",
    line: "#262626",
    edge: "#525252",
  });
  const depth = useRef(0);
  const lenis = useLenis();

  useEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (selectedId) lenis?.stop();
    else lenis?.start();
  }, [lenis, selectedId]);

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string) => styles.getPropertyValue(name).trim();
    setColors({
      background: read("--background"),
      line: read("--line"),
      edge: read("--edge"),
    });
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") useGallery.getState().select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="absolute inset-0">
      <Canvas flat dpr={[1, 2]} camera={{ fov: 75, position: [0, 0, 0] }}>
        <color attach="background" args={[colors.background]} />
        <fog attach="fog" args={[colors.background, 6, 42]} />
        <Rig depth={depth} />
        <Grid colors={colors} depth={depth} />
        {items.map((item) => (
          <Panel key={item.id} item={item} depth={depth} />
        ))}
        <Backdrop color={colors.background} />
      </Canvas>
    </div>
  );
}