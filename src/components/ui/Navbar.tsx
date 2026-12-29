"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useGallery } from "@/store/useGallery";

export default function Navbar() {
  const theme = useGallery((s) => s.theme);
  const toggleTheme = useGallery((s) => s.toggleTheme);
  const reduceMotion = useReducedMotion();

  return (
    <header className="grid h-20 shrink-0 grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 border-b border-line bg-background px-5 md:px-24">
      <Image
        src="/icon.png"
        alt="Logo"
        width={28}
        height={28}
        priority
        className={`h-7 w-7 justify-self-center object-contain ${theme === "dark" ? "invert" : ""}`}
      />

      <span className="scale-y-[1.35] text-center font-asset text-[clamp(0.5625rem,1.8vw,1.125rem)] leading-relaxed">
        Welcome
      </span>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.svg
            key={theme}
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? false : { opacity: 0, rotate: -45, scale: 0.65 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, rotate: 45, scale: 0.65 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {theme === "light" ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.42 1.42" />
                <path d="m17.65 17.65 1.42 1.42" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.35 17.65-1.42 1.42" />
                <path d="m19.07 4.93-1.42 1.42" />
              </>
            ) : (
              <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401Z" />
            )}
          </motion.svg>
        </AnimatePresence>
      </button>
    </header>
  );
}