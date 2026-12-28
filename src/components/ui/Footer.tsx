
"use client";

import { useGallery } from "@/store/useGallery";

const links = [
  { label: "udaysenapati6878@gmail.com", href: "mailto:udaysenapati6878@gmail.com" },
  { label: "+91 70034 79597", href: "tel:+917003479597" },
  { label: "GitHub", href: "https://github.com/UDAY005-UI" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/uday-senapati-a45157351/" },
];

export default function Footer() {
  const ended = useGallery((s) => s.ended);

  return (
    <footer
      className={`absolute inset-0 z-[5] flex flex-col overflow-y-auto bg-foreground px-8 pb-24 pt-24 text-background md:px-24 ${
        ended ? "visible" : "invisible"
      }`}
      style={{ clipPath: "circle(calc(var(--reveal, 0) * 75%) at 50% 50%)" }}
    >
      <div className="flex flex-1 -translate-y-12 flex-col items-center justify-center">
        <span className="mb-6 text-xs font-medium uppercase tracking-[0.3em] text-background/50 md:text-sm">
          Have a project in mind?
        </span>

        <h2 className="text-center text-6xl font-semibold tracking-tight md:text-9xl">
          Let’s work together
        </h2>
      </div>

      <nav className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-background/70">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="break-all transition-colors hover:text-background"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
