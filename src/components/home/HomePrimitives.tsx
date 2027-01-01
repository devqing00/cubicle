"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const CUBICLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Tactile spring-weighted magnetic wrapper for primary CTAs.
 * Mouse-only so touch scrolling never triggers hover offsets.
 */
export function MagneticCta({
  children,
  className,
  strength = 5,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.45 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, nx)) * strength);
    rawY.set(Math.max(-1, Math.min(1, ny)) * strength);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={prefersReduced ? undefined : { x, y }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Zero-CLS animated numeric readout for Naira pricing transitions.
 */
export function SlidingPrice({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <span className={cn("tabular-nums inline-block leading-[1.12]", className)}>
        {value}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative inline-flex overflow-hidden align-baseline py-0.5 leading-[1.12] tabular-nums",
        className
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "85%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-85%", opacity: 0 }}
          transition={{ duration: 0.28, ease: CUBICLE_EASE }}
          className="inline-block leading-[1.12] tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * GSAP ScrollTrigger-scrubbed editorial word reveal.
 * Renders full-contrast static text when prefers-reduced-motion is active.
 */
export function EditorialWordReveal({
  text,
  className,
  highlightWords = [],
}: {
  text: string;
  className?: string;
  highlightWords?: string[];
}) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const normalizedHighlights = new Set(
    highlightWords.map((w) => w.toLowerCase())
  );

  useGSAP(
    () => {
      const words = containerRef.current?.querySelectorAll("[data-reveal-word]");
      if (!words || words.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          words,
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 82%",
              end: "bottom 42%",
              scrub: 0.6,
            },
          }
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(words, { opacity: 1 });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  const words = text.split(" ");

  return (
    <p
      ref={containerRef}
      className={cn("text-balance", className)}
    >
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
        const isHighlighted = normalizedHighlights.has(clean);
        return (
          <span
            key={`${idx}-${word}`}
            data-reveal-word
            className={cn(
              "inline-block mr-[0.26em] transition-none",
              isHighlighted ? "text-[#0038d6]" : undefined
            )}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
