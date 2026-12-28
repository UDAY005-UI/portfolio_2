"use client";

import { items } from "@/data/projects";
import { useGallery } from "@/store/useGallery";

export default function ProjectTitle() {
  const activeId = useGallery((s) => s.activeId);
  const selectedId = useGallery((s) => s.selectedId);
  const ended = useGallery((s) => s.ended);

  const item = items.find((i) => i.id === activeId);
  if (!item) return null;

  const hidden = selectedId !== null || ended;

  return (
    <div
      aria-hidden={hidden}
      className={`pointer-events-none absolute inset-x-8 bottom-6 z-10 transition-opacity duration-300 md:inset-x-24 ${
        hidden ? "opacity-0" : "opacity-100"
      }`}
    >
      <h2 className="text-3xl font-semibold tracking-tight">{item.title}</h2>
      <p className="mt-1 text-sm text-muted">{item.subtitle}</p>
    </div>
  );
}