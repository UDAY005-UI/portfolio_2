"use client";

import { useState } from "react";
import { items } from "@/data/projects";
import { useGallery } from "@/store/useGallery";

export default function ProjectDetails() {
  const openedId = useGallery((s) => s.openedId);
  const select = useGallery((s) => s.select);
  const [shownId, setShownId] = useState<string | null>(null);

  if (openedId && openedId !== shownId) setShownId(openedId);

  const item = items.find((i) => i.id === shownId);
  if (!item) return null;

  return (
    <aside
      key={item.id}
      data-lenis-prevent
      aria-hidden={!openedId}
      className={`${openedId ? "details-in" : "details-out"} absolute inset-x-8 bottom-6 z-10 max-h-[40dvh] overflow-y-auto overscroll-contain text-center font-montserrat md:right-auto md:bottom-auto md:left-[calc(50%_+_(var(--media-w,0px)_-_20.5rem)/2)] md:top-1/2 md:max-h-[85%] md:w-96 md:-translate-y-1/2 md:text-left`}
    >
      <h1 className="text-4xl font-bold tracking-wide">{item.title}</h1>
      <p className="mt-1 text-sm text-muted">{item.subtitle}</p>
      <p className="mt-4 text-justify leading-relaxed hyphens-auto [text-align-last:center] md:text-left md:hyphens-manual md:[text-align-last:auto]">
        {item.description}
      </p>
      {item.tagGroups && (
        <div className="mt-4 divide-y divide-line">
          {item.tagGroups.map((group) => (
            <section key={group.label} className="py-3">
              <h2 className="mb-2 text-sm font-semibold tracking-wide text-foreground/80">{group.label}</h2>
              <ul className="flex flex-wrap justify-center gap-2 md:justify-start">
                {group.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-line px-3 py-1 text-sm">
                    {tag}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {item.tags && (
        <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
          {item.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-line px-3 py-1 text-sm">
              {tag}
            </li>
          ))}
        </ul>
      )}
      {item.gallery && item.gallery.length > 0 && (
        <div className="mt-4 grid grid-cols-2 items-start gap-2">
          {item.gallery.map((src) => (
            <img key={src} src={src} alt="" className="h-auto w-full" />
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
        {item.link && (
          <a
            href={item.link.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-line px-5 py-2 text-sm font-medium transition-colors hover:bg-foreground/10"
          >
            {item.link.label}
          </a>
        )}
        {item.github && (
          <a
            href={item.github.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-line px-5 py-2 text-sm font-medium transition-colors hover:bg-foreground/10"
          >
            {item.github.label}
          </a>
        )}
        <button
          type="button"
          onClick={() => select(null)}
          className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background"
        >
          Close
        </button>
      </div>
    </aside>
  );
}