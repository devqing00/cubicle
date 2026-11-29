"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  MotionValue,
} from "motion/react";

const FIZENS_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Bulletproof viewport reveal hook for Framer Motion (`motion/react`).
 * Must be attached to a static, non-transformed wrapper element so IntersectionObserver
 * and getBoundingClientRect always measure the true layout box—preventing any element
 * from ever stalling in a pre-animation state across iframes, fast scrolling, or tall/short viewports.
 */
function useReliableReveal(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = "90px 0px 90px 0px"
) {
  const framerInView = useInView(ref, { once: true, amount: "some" });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (framerInView || revealed) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const id = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(id);
    }

    const el = ref.current;
    if (!el) return;

    const checkRect = () => {
      const node = ref.current;
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 80 && rect.bottom >= -80) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    const rafId = requestAnimationFrame(checkRect);
    const settleTimer = window.setTimeout(checkRect, 160);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setRevealed(true);
              observer?.disconnect();
              break;
            }
          }
        },
        { threshold: 0, rootMargin }
      );
      observer.observe(el);
    }

    const onScrollOrResize = () => {
      if (checkRect()) {
        window.removeEventListener("scroll", onScrollOrResize);
        window.removeEventListener("resize", onScrollOrResize);
      }
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      observer?.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [ref, framerInView, revealed, rootMargin]);

  return framerInView || revealed;
}

/**
 * Fizens signature staggered character roll on hover.
 * Preserves accessible text via `sr-only` while rolling duplicate glyphs visually.
 */
export function RollingText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const chars = Array.from(text);

  return (
    <span className={`relative inline-flex overflow-hidden leading-none ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((char, idx) => (
          <span
            key={`${idx}-${char}`}
            className="relative inline-block overflow-hidden h-[1.15em]"
          >
            <span
              className="fizens-roll-char"
              style={{ transitionDelay: `${Math.min(idx * 14, 180)}ms` }}
            >
              <span className="block leading-[1.15]">
                {char === " " ? "\u00A0" : char}
              </span>
              <span className="block leading-[1.15] absolute top-full left-0">
                {char === " " ? "\u00A0" : char}
              </span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Top-edge scroll progress hairline bar with spring smoothing.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-0 left-0 right-0 h-[2.5px] bg-[#0040c1] z-[60] pointer-events-none"
    />
  );
}

/**
 * Fizens signature pill button with embedded circular cobalt arrow badge:
 * [ Get Started Free   (↗) ]
 */
export function FizensPillButton({
  href,
  label,
  variant = "ice",
  className = "",
}: {
  href: string;
  label: string;
  variant?: "ice" | "white" | "cobalt";
  className?: string;
}) {
  const containerClasses =
    variant === "white"
      ? "bg-white hover:bg-[#eff4ff] text-[#0040c1] shadow-[0_12px_28px_rgba(0,22,74,0.18)]"
      : variant === "cobalt"
      ? "bg-[#0040c1] hover:bg-[#003399] text-white shadow-[0_10px_28px_rgba(0,64,193,0.28)]"
      : "bg-[#eff4ff] hover:bg-[#e0ebff] text-[#0040c1] shadow-[0_6px_22px_rgba(0,64,193,0.08)]";

  const circleClasses =
    variant === "cobalt"
      ? "bg-white text-[#0040c1]"
      : "bg-[#0040c1] text-white group-hover:bg-[#003399]";

  return (
    <Link
      href={href}
      className={`group inline-flex items-center justify-between gap-4 pl-6 pr-2 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shrink-0 ${containerClasses} ${className}`}
    >
      <RollingText text={label} />
      <span
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-12 ${circleClasses}`}
      >
        <ArrowUpRight size={16} strokeWidth={2.2} />
      </span>
    </Link>
  );
}

/**
 * Framer Motion Masked Split-Word Headline Reveal:
 * Each word rises smoothly out of a crisp overflow-hidden baseline mask with subtle rotational settle,
 * backed by useReliableReveal so headlines always resolve crisply in any viewport.
 */
export function MaskedTextReveal({
  text,
  className = "",
  delay = 0,
  stagger = 0.036,
  as = "h2",
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useReliableReveal(ref);
  const words = text.split(" ");
  const Tag = as;

  return (
    <div ref={ref}>
      <Tag className={className} style={{ textWrap: "balance" }}>
        {words.map((word, idx) => (
          <span
            key={`${idx}-${word}`}
            className="inline-block overflow-hidden align-bottom mr-[0.24em] pb-[0.06em] -mb-[0.06em]"
          >
            <motion.span
              initial={{ y: "105%", rotate: 2.5 }}
              animate={active ? { y: "0%", rotate: 0 } : { y: "105%", rotate: 2.5 }}
              transition={{
                duration: 0.62,
                delay: active ? delay + idx * stagger : 0,
                ease: FIZENS_EASE,
              }}
              className="inline-block will-change-transform origin-bottom-left"
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

/**
 * Framer Motion Fluid Kinetic Reveal:
 * Measures the static outer wrapper so the inner motion layer never stalls in pre-animation state,
 * gliding cleanly into full opacity and zero transform the moment it enters view.
 */
export function FizensReveal({
  children,
  delay = 0,
  y = 26,
  x = 0,
  scale = 0.96,
  blur: _blur = false,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  blur?: boolean;
  className?: string;
}) {
  void _blur;
  const ref = useRef<HTMLDivElement>(null);
  const isActive = useReliableReveal(ref, "120px 0px 120px 0px");
  const safeY = Math.min(Math.max(y, -32), 32);
  const safeX = Math.min(Math.max(x, -32), 32);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: safeY, x: safeX, scale }}
      animate={
        isActive
          ? { opacity: 1, y: 0, x: 0, scale: 1 }
          : { opacity: 0, y: safeY, x: safeX, scale }
      }
      transition={{
        duration: 0.62,
        delay: isActive ? delay : 0,
        ease: FIZENS_EASE,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Framer Motion 3D Perspective Spring Reveal:
 * Triggers as soon as a card enters the viewport and springs cleanly into 100% level,
 * full-scale alignment—delivering unmistakable 3D un-tilt & convergence motion without ever
 * hanging crooked or sunk in pre-animation state mid-scroll.
 */
export function ScrollScaleReveal({
  children,
  className = "",
  yOffset = 42,
  xOffset = 0,
  minScale = 0.93,
  rotateFrom = 0,
  rotateXFrom = 8,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  yOffset?: number;
  xOffset?: number;
  minScale?: number;
  rotateFrom?: number;
  rotateXFrom?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useReliableReveal(ref, "70px 0px 70px 0px");

  const startY = Math.min(Math.max(yOffset * 0.42, 22), 46);
  const startX = Math.max(-28, Math.min(28, xOffset * 0.55));
  const startScale = Math.max(0.92, Math.min(0.97, minScale + 0.07));
  const startRotate = Math.max(-2.6, Math.min(2.6, rotateFrom * 0.6));
  const startRotateX = Math.max(0, Math.min(9, rotateXFrom * 0.6));

  return (
    <div ref={ref} style={{ perspective: 1200 }} className={className}>
      <motion.div
        initial={{
          opacity: 0,
          scale: startScale,
          y: startY,
          x: startX,
          rotate: startRotate,
          rotateX: startRotateX,
        }}
        animate={
          active
            ? {
                opacity: 1,
                scale: 1,
                y: 0,
                x: 0,
                rotate: 0,
                rotateX: 0,
              }
            : {
                opacity: 0,
                scale: startScale,
                y: startY,
                x: startX,
                rotate: startRotate,
                rotateX: startRotateX,
              }
        }
        transition={{
          type: "spring",
          stiffness: 125,
          damping: 20,
          mass: 0.72,
          delay: active ? delay : 0,
        }}
        style={{ transformOrigin: "50% 75%" }}
        className="w-full h-full flex will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Continuous Framer Motion scroll-linked vertical, horizontal, 3D rotational & scale parallax wrapper.
 */
export function ScrollParallax({
  children,
  offset = 64,
  xOffset = 0,
  rotateFrom = 0,
  rotateTo = 0,
  rotateYFrom = 0,
  rotateYTo = 0,
  scaleFrom = 1,
  scaleTo = 1,
  className = "",
}: {
  children: React.ReactNode;
  offset?: number;
  xOffset?: number;
  rotateFrom?: number;
  rotateTo?: number;
  rotateYFrom?: number;
  rotateYTo?: number;
  scaleFrom?: number;
  scaleTo?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 20,
    mass: 0.45,
  });

  const y = useTransform(smooth, [0, 1], [offset, -offset]);
  const x = useTransform(smooth, [0, 1], [xOffset, -xOffset]);
  const rotate = useTransform(smooth, [0, 1], [rotateFrom, rotateTo]);
  const rotateY = useTransform(smooth, [0, 1], [rotateYFrom, rotateYTo]);
  const scale = useTransform(smooth, [0, 1], [scaleFrom, scaleTo]);

  return (
    <div ref={ref} style={{ perspective: 1100 }} className={className}>
      <motion.div
        style={{ y, x, rotate, rotateY, scale }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Fizens Opposing Dual-Row Scroll-Scrubbed Kinetic Display Band (mirrors VARIETY / FEATURES):
 * Row 1 glides boldly rightward and Row 2 glides boldly leftward with subtle skew as you scroll.
 */
export function ScrollKineticBand({
  topWord,
  bottomWord,
}: {
  topWord: string;
  bottomWord: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 82,
    damping: 20,
    mass: 0.45,
  });

  const topX = useTransform(smooth, [0, 1], [-420, 420]);
  const bottomX = useTransform(smooth, [0, 1], [420, -420]);
  const skewX = useTransform(smooth, [0, 0.5, 1], [-5, 0, 5]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="py-14 sm:py-20 overflow-hidden select-none pointer-events-none"
    >
      <motion.div
        style={{ x: topX, skewX }}
        className="will-change-transform flex items-center justify-center gap-8 whitespace-nowrap"
      >
        <span className="font-heading text-[68px] sm:text-[116px] lg:text-[156px] font-semibold leading-[0.94] tracking-[-0.03em] text-[#d5e3ff] uppercase">
          {topWord}
        </span>
        <span className="font-heading text-[68px] sm:text-[116px] lg:text-[156px] font-semibold leading-[0.94] tracking-[-0.03em] text-[#e8efff] uppercase">
          · {topWord}
        </span>
      </motion.div>

      <motion.div
        style={{ x: bottomX, skewX }}
        className="will-change-transform flex items-center justify-center gap-8 whitespace-nowrap mt-1"
      >
        <span className="font-heading text-[68px] sm:text-[116px] lg:text-[156px] font-semibold leading-[0.94] tracking-[-0.03em] text-[#bdd4ff] uppercase">
          {bottomWord}
        </span>
        <span className="font-heading text-[68px] sm:text-[116px] lg:text-[156px] font-semibold leading-[0.94] tracking-[-0.03em] text-[#d5e3ff] uppercase">
          · {bottomWord}
        </span>
      </motion.div>
    </div>
  );
}

/**
 * 100% Solid Baseline-Locked Scroll-Scrubbed Color-Fill Manifesto Text:
 * Sweeps cleanly word-by-word into electric `#0040c1` as you scroll without dropping
 * words off the baseline or leaving trailing words washed out when centered in view.
 */
function ManifestoWord({
  word,
  progress,
  range,
  highlight,
  variant,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlight: boolean;
  variant: "ink" | "cobalt";
}) {
  const fromColor = variant === "cobalt" ? "#93b4ff" : "#94a3b8";
  const toColor =
    variant === "cobalt" ? "#0040c1" : highlight ? "#0040c1" : "#171717";

  const color = useTransform(progress, range, [fromColor, toColor]);

  return (
    <motion.span
      style={{ color }}
      className="inline-block mr-[0.25em]"
    >
      {word}
    </motion.span>
  );
}

export function ScrollManifestoText({
  text,
  highlightWords = [],
  variant = "ink",
  showProgressLine = true,
  className = "",
}: {
  text: string;
  highlightWords?: string[];
  variant?: "ink" | "cobalt";
  showProgressLine?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.96", "end 0.68"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  const barScaleX = useTransform(smoothProgress, [0, 1], [0.06, 1]);
  const words = text.split(" ");
  const normalizedHighlights = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <div ref={containerRef}>
      <h2 className={className} style={{ textWrap: "balance" }}>
        {words.map((word, index) => {
          const start = index / words.length;
          const end = Math.min(1, start + 1.2 / words.length);
          const cleanWord = word.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
          return (
            <ManifestoWord
              key={`${index}-${word}`}
              word={word}
              progress={smoothProgress}
              range={[start, end]}
              highlight={normalizedHighlights.has(cleanWord)}
              variant={variant}
            />
          );
        })}
      </h2>

      {showProgressLine && (
        <div className="h-[2px] w-full bg-[#e5e7eb] rounded-full overflow-hidden mb-8">
          <motion.div
            style={{ scaleX: barScaleX, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-[#0040c1]"
          />
        </div>
      )}
    </div>
  );
}

/**
 * Animated number counter triggered on viewport visibility with tabular numerals.
 */
export function CountUpMetric({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 1100,
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useReliableReveal(ref);
  const [display, setDisplay] = useState<string>(() =>
    decimals > 0 ? target.toFixed(decimals) : Math.round(target).toLocaleString("en-US")
  );

  useEffect(() => {
    if (!isInView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      const current = target * eased;

      if (decimals > 0) {
        setDisplay(current.toFixed(decimals));
      } else {
        setDisplay(Math.round(current).toLocaleString("en-US"));
      }

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target, decimals, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * Framer Motion Vertical Scroll Odometer Counter:
 * Splits a formatted metric string (e.g. "1,250+", "98.4%", "24h", "4.9/5") into individual
 * vertical rolling digit drums that physically scroll vertically into place as the card enters view.
 */
export function VerticalScrollCounter({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const active = useReliableReveal(ref, "80px 0px 80px 0px");
  const chars = Array.from(value);

  let digitOrdinal = 0;

  return (
    <span
      ref={ref}
      aria-label={value}
      className={`inline-flex items-baseline tabular-nums leading-none ${className}`}
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((char, idx) => {
          const isDigit = /^[0-9]$/.test(char);
          if (!isDigit) {
            return (
              <span key={`sep-${idx}-${char}`} className="inline-block leading-[1.08]">
                {char}
              </span>
            );
          }

          const targetDigit = Number(char);
          const colIdx = digitOrdinal++;
          // Build a vertical drum reel: first digit rolls smoothly 0..target;
          // later digits spin through one extra 0..9 cycle for rich vertical odometer momentum.
          const extraCycles = colIdx === 0 ? 0 : 1;
          const reel: number[] = [];
          for (let c = 0; c < extraCycles; c++) {
            for (let d = 0; d <= 9; d++) reel.push(d);
          }
          for (let d = 0; d <= targetDigit; d++) {
            reel.push(d);
          }
          const finalIndex = reel.length - 1;

          return (
            <span
              key={`digit-${idx}-${char}`}
              className="relative inline-block overflow-hidden h-[1.08em] leading-[1.08] align-baseline"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
              }}
            >
              {/* Invisible placeholder reserves exact digit width */}
              <span className="invisible block leading-[1.08]">{char}</span>
              <motion.span
                initial={{ y: "0em" }}
                animate={{ y: active ? `${-finalIndex * 1.08}em` : "0em" }}
                transition={{
                  duration: 0.95 + colIdx * 0.16,
                  delay: active ? colIdx * 0.06 : 0,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute top-0 left-0 right-0 flex flex-col will-change-transform"
              >
                {reel.map((num, rIdx) => (
                  <span
                    key={rIdx}
                    className="block h-[1.08em] leading-[1.08] text-center"
                  >
                    {num}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
