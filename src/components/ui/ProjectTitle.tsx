"use client";

import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { items } from "@/data/projects";
import { useGallery } from "@/store/useGallery";

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  visible: { transition: { staggerChildren: 0.07 } },
  exit: { transition: { staggerChildren: 0.04 } },
};

const line: Variants = {
  hidden: { y: "110%", opacity: 0, filter: "blur(6px)" },
  visible: { y: "0%", opacity: 1, filter: "blur(0px)", transition: { duration: 0.55, ease: EASE } },
  exit: { y: "-110%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.25, ease: "easeIn" } },
};

const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export default function ProjectTitle() {
  const activeId = useGallery((s) => s.activeId);
  const selectedId = useGallery((s) => s.selectedId);
  const ended = useGallery((s) => s.ended);
  const select = useGallery((s) => s.select);
  const reduceMotion = useReducedMotion();

  const item = items.find((i) => i.id === activeId);
  const hidden = selectedId !== null || ended;
  const variants = reduceMotion ? fade : line;

  return (
    <div
      className={`pointer-events-none absolute inset-x-8 bottom-6 z-10 font-montserrat transition-[opacity,visibility] duration-300 md:inset-x-24 ${
        hidden ? "invisible opacity-0" : "visible opacity-100"
      }`}
    >
      <AnimatePresence mode="wait">
        {item && (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => select(item.id)}
            variants={container}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`block w-fit max-w-full py-2 text-left ${hidden ? "pointer-events-none" : "pointer-events-auto"}`}
          >
            <span className="block overflow-hidden pb-1">
              <motion.span variants={variants} className="block text-3xl font-bold tracking-wide">
                {item.title}
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span variants={variants} className="block text-sm font-normal text-muted">
                {item.subtitle}
              </motion.span>
            </span>
            <span className="block overflow-hidden md:hidden">
              <motion.span variants={variants} className="mt-2 block text-sm font-normal underline underline-offset-4">
                Tap to view
              </motion.span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}