"use client";

import { useGallery } from "@/store/useGallery";
import LiquidText from "./LiquidText";

const WORDS = ["Let’s", "work", "together"];

const links = [
  { label: "udaysenapati6878@gmail.com", href: "mailto:udaysenapati6878@gmail.com" },
  { label: "+91 70034 79597", href: "tel:+917003479597" },
  { label: "GitHub", href: "https://github.com/UDAY005-UI" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/uday-senapati-a45157351/" },
];

export default function Footer() {
  const ended = useGallery((s) => s.ended);
  const theme = useGallery((s) => s.theme);

  return (
    <footer
      className={`absolute inset-0 z-[5] flex flex-col overflow-y-auto bg-foreground px-8 pb-16 pt-16 font-montserrat text-background md:px-24 md:pb-24 md:pt-24 ${
        ended ? "visible" : "invisible"
      }`}
      style={{ clipPath: "circle(calc(var(--reveal, 0) * 75%) at 50% 50%)" }}
    >
      <div className="flex flex-1 flex-col items-center justify-center md:-translate-y-12">
        <span className="mb-4 text-center text-xs font-medium uppercase tracking-[0.3em] text-background/50 md:mb-1 md:text-sm">
          Have a project in mind?
        </span>

        <div className="w-full md:origin-[50%_20%] md:scale-y-[1.35]">
          <LiquidText words={WORDS} active={ended} palette={theme === "dark" ? "onLight" : "onDark"} />
        </div>
      </div>

      <nav className="grid grid-cols-[1.4fr_1fr] gap-x-3 gap-y-5 text-xs text-background/70 md:flex md:flex-wrap md:items-center md:justify-between md:gap-x-8 md:gap-y-3 md:text-base">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="min-w-0 break-all py-1 transition-colors even:justify-self-end hover:text-background"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}