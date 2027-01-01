"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
} from "@/components/ui/CubicleIcons";
import { CEFR_LEVELS } from "@/lib/marketing-data";
import { CUBICLE_EASE } from "@/components/home/HomePrimitives";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WAVE_BARS = [34, 62, 88, 48, 94, 72, 40, 82, 66, 90, 52, 76, 44, 68, 56, 36];

export default function StandoutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [cefrIndex, setCefrIndex] = useState(3); // B2 default
  const [shifted, setShifted] = useState(false);
  const [playingRecap, setPlayingRecap] = useState(false);
  const prefersReduced = useReducedMotion();
  const activeCefr = CEFR_LEVELS[cefrIndex];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-standout-row]");
        rows.forEach((row) => {
          gsap.from(row, {
            y: 36,
            opacity: 0,
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: {
              trigger: row,
              start: "top 86%",
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="standout"
      className="bg-[#fcfaf7] py-24 sm:py-32 lg:py-36 overflow-x-clip scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 space-y-20 sm:space-y-28">
        {/* Section Heading (No eyebrow kicker) */}
        <div className="max-w-3xl">
          <h2 className="font-heading text-[2.2rem] sm:text-[3.25rem] lg:text-[3.75rem] font-medium text-[#0b1224] leading-[1.06] tracking-[-0.035em] text-balance">
            Built for live conversation, not endless streaks.
          </h2>
        </div>

        {/* Chapter A: Measurable CEFR Fluency Trajectory */}
        <div
          data-standout-row
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          <div className="lg:col-span-5 space-y-5">
            <h3 className="font-heading text-2xl sm:text-3xl font-medium text-[#0b1224] leading-[1.16] tracking-[-0.025em]">
              See your CEFR level move every month.
            </h3>
            <p className="text-[15.5px] text-[#3a4256] leading-[1.65] max-w-[42ch]">
              Every lesson feeds into real oral benchmarks—whether you&apos;re
              preparing for TEF Canada, DELE B2, Goethe, or executive meetings.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-[#1e2638]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0038d6] shrink-0" />
                <span>Live pronunciation corrections mid-conversation</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0038d6] shrink-0" />
                <span>Timed oral mock rounds for exam readiness</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 rounded-[30px] cubicle-surface-midnight p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-heading text-sm font-medium text-white">
                CEFR Speaking Trajectory
              </span>
              <div
                role="tablist"
                aria-label="CEFR fluency scale"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-white/8 border border-white/10"
              >
                {CEFR_LEVELS.map((lvl, idx) => {
                  const active = idx === cefrIndex;
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCefrIndex(idx)}
                      className={`relative px-3 py-1 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer ${
                        active
                          ? "text-white"
                          : "text-blue-100/70 hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-cefr-pill"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-full cubicle-surface-cobalt"
                        />
                      )}
                      <span className="relative z-10">{lvl.level}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Milestone Bars */}
            <div className="flex items-end gap-2.5 sm:gap-3.5 h-28 pt-2">
              {CEFR_LEVELS.map((lvl, idx) => {
                const heightPct = 28 + idx * 17;
                const reached = idx <= cefrIndex;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => setCefrIndex(idx)}
                    aria-label={`Inspect CEFR ${lvl.level}`}
                    className="flex-1 h-full flex flex-col justify-end items-center gap-2 cursor-pointer group"
                  >
                    <div className="w-full h-full flex items-end rounded-t-xl bg-white/6 overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{
                          scaleY: heightPct / 100,
                          opacity: reached ? 1 : 0.25,
                        }}
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 280, damping: 24 }
                        }
                        style={{ transformOrigin: "bottom" }}
                        className={`w-full h-full rounded-t-xl ${
                          idx === cefrIndex
                            ? "cubicle-bar-cobalt"
                            : "bg-[#6094ff]"
                        }`}
                      />
                    </div>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        idx === cefrIndex
                          ? "text-white font-semibold"
                          : "text-blue-200/60"
                      }`}
                    >
                      {lvl.level}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Fixed-Height Readout */}
            <div className="pt-5 border-t border-white/12 min-h-[112px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeCefr.level}
                  initial={
                    prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: 0.2, ease: CUBICLE_EASE }}
                  className="space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-heading text-base font-medium text-white">
                      {activeCefr.level} · {activeCefr.title}
                    </span>
                    <span className="font-mono text-[#9ec5ff] tabular-nums">
                      {activeCefr.timeline}
                    </span>
                  </div>
                  <p className="text-sm text-blue-100/78 leading-relaxed">
                    {activeCefr.capability}
                  </p>
                  <p className="font-mono text-xs text-blue-200/90 pt-1">
                    {activeCefr.dialogue}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Chapter B: Flexible 1-Tap Rescheduling (Mirrored Layout) */}
        <div
          data-standout-row
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          <div className="lg:col-span-7 order-2 lg:order-1 rounded-[30px] bg-[#f2ede3] border border-[#e0d9ca] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#0b1224]">
                <Calendar className="w-4 h-4 text-[#0038d6]" />
                <span>1-Tap Slot Shift</span>
              </div>
              <button
                type="button"
                onClick={() => setShifted((prev) => !prev)}
                className="cubicle-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap"
              >
                <motion.span
                  animate={{ rotate: shifted ? 180 : 0 }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 320, damping: 24 }
                  }
                  className="inline-flex"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </motion.span>
                <span>{shifted ? "Restore Thursday" : "Shift to Friday"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div
                animate={{
                  scale: !shifted ? 1 : 0.97,
                  opacity: !shifted ? 1 : 0.52,
                }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 340, damping: 28 }
                }
                className={`rounded-2xl p-5 border transition-colors ${
                  !shifted
                    ? "bg-white border-[#0038d6]/40 shadow-[0_10px_28px_-14px_rgba(0,56,214,0.22)]"
                    : "bg-[#faf7f0] border-[#dfd8c9]"
                }`}
              >
                <p className="text-xs text-[#5d6474] mb-1.5">Current Slot</p>
                <p className="font-heading text-xl font-medium text-[#0b1224] tabular-nums">
                  Thu · 03:00 PM
                </p>
                <p className="text-xs text-[#4a5264] mt-2">
                  Spanish 1-on-1 · 60 min
                </p>
              </motion.div>

              <motion.div
                animate={{
                  scale: shifted ? 1 : 0.97,
                  opacity: shifted ? 1 : 0.52,
                }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 340, damping: 28 }
                }
                className={`rounded-2xl p-5 border transition-colors ${
                  shifted
                    ? "bg-white border-[#0038d6]/40 shadow-[0_10px_28px_-14px_rgba(0,56,214,0.22)]"
                    : "bg-[#faf7f0] border-[#dfd8c9]"
                }`}
              >
                <p className="text-xs text-[#0038d6] font-medium mb-1.5">
                  Updated Slot · Free
                </p>
                <p className="font-heading text-xl font-medium text-[#0b1224] tabular-nums">
                  Fri · 06:00 PM
                </p>
                <p className="text-xs text-[#4a5264] mt-2">
                  {shifted
                    ? "Google Meet & calendar synced"
                    : "Zero penalty up to 24h before"}
                </p>
              </motion.div>
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
            <h3 className="font-heading text-2xl sm:text-3xl font-medium text-[#0b1224] leading-[1.16] tracking-[-0.025em]">
              Schedule around real life, never lose a credit.
            </h3>
            <p className="text-[15.5px] text-[#3a4256] leading-[1.65] max-w-[42ch]">
              Late client call? Move any paid lesson for free up to 24 hours
              ahead. Your Google Meet link and calendar invite update
              automatically in your local timezone.
            </p>
          </div>
        </div>

        {/* Chapter C: Authentic WhatsApp Post-Lesson Recaps */}
        <div
          data-standout-row
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          <div className="lg:col-span-5 space-y-5">
            <h3 className="font-heading text-2xl sm:text-3xl font-medium text-[#0b1224] leading-[1.16] tracking-[-0.025em]">
              Practice doesn&apos;t stop when the call ends.
            </h3>
            <p className="text-[15.5px] text-[#3a4256] leading-[1.65] max-w-[42ch]">
              Within an hour of every session, your tutor sends crisp phrase
              corrections, pronunciation notes, and a short speaking prompt
              straight to your WhatsApp.
            </p>
          </div>

          <div className="lg:col-span-7 rounded-[30px] bg-white border border-[#e3ddd2] overflow-hidden shadow-[0_18px_48px_-24px_rgba(11,18,36,0.14)]">
            {/* Chat Header */}
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-white border-b border-[#ece7dc]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#dfd8ca]">
                  <Image
                    src="/images/home/coach-webcam.jpg"
                    alt="Coach Adaora"
                    fill
                    sizes="40px"
                    className="object-cover object-[50%_26%]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-heading text-sm font-semibold text-[#0b1224] truncate">
                    Coach Adaora · French TEF
                  </p>
                  <p className="text-xs text-[#5d6474]">
                    WhatsApp · Verified coaching thread
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 font-semibold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Online</span>
              </span>
            </div>

            {/* Authentic 3-Bubble WhatsApp Micro-Conversation */}
            <div className="bg-[#f3efe6] p-5 sm:p-6 space-y-3.5">
              {/* Bubble 1: Incoming Coach Voice Note */}
              <div className="flex justify-start">
                <div className="w-full max-w-[340px] rounded-[20px] rounded-tl-md bg-white px-4 py-3 shadow-[0_4px_14px_-6px_rgba(11,18,36,0.12)] space-y-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPlayingRecap((prev) => !prev)}
                      aria-label={
                        playingRecap
                          ? "Pause coach voice note preview"
                          : "Play coach voice note preview"
                      }
                      className="w-10 h-10 rounded-full cubicle-btn-primary flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {playingRecap ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>

                    <div
                      className="flex-1 flex items-center gap-1 h-8 overflow-hidden"
                      aria-hidden="true"
                    >
                      {WAVE_BARS.map((height, idx) => (
                        <span
                          key={idx}
                          style={{
                            height: `${height}%`,
                            animationDelay: `${idx * 65}ms`,
                          }}
                          className={`flex-1 rounded-full transition-colors ${
                            playingRecap
                              ? "cubicle-bar-cobalt fizens-wave-idle"
                              : "bg-[#c9c0ae]"
                          }`}
                        />
                      ))}
                    </div>

                    <span className="font-mono text-[11px] text-[#434b5e] tabular-nums shrink-0">
                      {playingRecap ? "0:18" : "0:45"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#696f7d] px-0.5">
                    <span>Voice note · Pronunciation tip</span>
                    <span>18:12</span>
                  </div>
                </div>
              </div>

              {/* Bubble 2: Incoming Inline Phrase Correction */}
              <div className="flex justify-start">
                <div className="max-w-[88%] rounded-[20px] rounded-tl-md bg-white px-4 py-3.5 shadow-[0_4px_14px_-6px_rgba(11,18,36,0.12)] space-y-2">
                  <p className="text-sm text-[#1e2638] leading-relaxed">
                    Great flow on Section B today. Quick swap before Thursday&apos;s
                    mock round:
                  </p>
                  <p className="text-sm leading-relaxed">
                    <span className="text-[#8f2d3c] line-through decoration-[#8f2d3c]/60 mr-2">
                      Je suis excité
                    </span>
                    <span className="font-semibold text-[#0038d6]">
                      → J&apos;ai vraiment hâte
                    </span>
                  </p>
                  <span className="block text-right text-[10px] font-mono text-[#696f7d]">
                    18:13
                  </span>
                </div>
              </div>

              {/* Bubble 3: Outgoing Learner Reply with Double Blue Read Ticks */}
              <div className="flex justify-end">
                <div className="max-w-[82%] rounded-[20px] rounded-tr-md cubicle-surface-cobalt px-4 py-3 space-y-1.5">
                  <p className="text-sm text-white leading-relaxed">
                    Got it—practicing that out loud before Thursday&apos;s mock!
                  </p>
                  <div className="flex items-center justify-end gap-1 text-[10px] font-mono text-blue-100/85">
                    <span>18:16</span>
                    <span className="inline-flex items-center -space-x-1.5" aria-label="Read">
                      <Check className="w-3 h-3 text-[#b5d6ff]" />
                      <Check className="w-3 h-3 text-[#b5d6ff]" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
