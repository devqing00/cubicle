"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Calendar, CheckCircle2, RefreshCw, Shield, Sparkles } from "lucide-react";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { CEFR_LEVELS } from "@/lib/marketing-data";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollParallax,
} from "@/components/motion/FizensPrimitives";

const TOTAL_CARDS = 3;

/**
 * True Parent-Tracked Fizens Sticky Stacking Deck Card:
 * Tracks the scroll progress of the outer multi-card deck container (never the sticky element itself),
 * so each underlying card genuinely scales back, lifts into a neat tiered lip, tilts subtly in 3D,
 * and receives a soft cool depth veil as the incoming card glides cleanly up over it.
 */
function StackingBenefitCard({
  index,
  deckProgress,
  children,
}: {
  index: number;
  deckProgress: MotionValue<number>;
  children: React.ReactNode;
}) {
  const isLast = index === TOTAL_CARDS - 1;

  // Define exact scroll segments on the parent deck [0..1]:
  // Card 0: rests full [0..0.08], recedes as Card 1 covers it [0.08..0.52], recedes deeper as Card 2 covers [0.52..0.96]
  // Card 1: rises crisply into focus [0.04..0.46], rests [0.46..0.54], recedes as Card 2 covers [0.54..0.96]
  // Card 2: rises crisply into focus [0.50..0.92], stays 100% sharp on top [0.92..1]
  const scaleInput =
    index === 0
      ? [0, 0.08, 0.52, 0.96]
      : index === 1
      ? [0.04, 0.44, 0.54, 0.96]
      : [0.48, 0.9, 1];

  const scaleOutput =
    index === 0
      ? [1, 1, 0.92, 0.86]
      : index === 1
      ? [0.96, 1, 1, 0.93]
      : [0.96, 1, 1];

  const yInput =
    index === 0
      ? [0, 0.08, 0.52, 0.96]
      : index === 1
      ? [0.04, 0.44, 0.54, 0.96]
      : [0.48, 0.9, 1];

  const yOutput =
    index === 0
      ? [0, 0, -18, -32]
      : index === 1
      ? [28, 0, 0, -14]
      : [32, 0, 0];

  const rotateXInput =
    index === 0
      ? [0, 0.08, 0.52, 0.96]
      : index === 1
      ? [0.04, 0.44, 0.54, 0.96]
      : [0.48, 0.9, 1];

  const rotateXOutput =
    index === 0
      ? [0, 0, 2.2, 3.6]
      : index === 1
      ? [2.4, 0, 0, 2.2]
      : [2.4, 0, 0];

  const veilInput =
    index === 0
      ? [0, 0.14, 0.52, 0.96]
      : index === 1
      ? [0, 0.56, 0.96]
      : [0, 1];

  const veilOutput =
    index === 0
      ? [0, 0, 0.36, 0.54]
      : index === 1
      ? [0, 0, 0.34]
      : [0, 0];

  const scale = useTransform(deckProgress, scaleInput, scaleOutput);
  const y = useTransform(deckProgress, yInput, yOutput);
  const rotateX = useTransform(deckProgress, rotateXInput, rotateXOutput);
  const veilOpacity = useTransform(deckProgress, veilInput, veilOutput);

  // Staggered sticky top offsets below the floating navbar so all 3 tiered rims stay cleanly visible
  const stickyTopPx = 108 + index * 22;

  return (
    <div
      className="w-full lg:sticky"
      style={{
        top: `${stickyTopPx}px`,
        zIndex: 10 + index,
        perspective: 1400,
      }}
    >
      <motion.div
        style={{
          scale,
          y,
          rotateX,
          transformOrigin: "50% 0%",
        }}
        className="relative w-full will-change-transform rounded-[32px] bg-[#f8faff] border border-[#d6e4ff] shadow-[0_28px_72px_rgba(0,44,148,0.12),0_4px_16px_rgba(0,64,193,0.06)] p-6 sm:p-10 lg:px-12 lg:py-10 lg:h-[492px] flex flex-col justify-center overflow-hidden"
      >
        {/* Top-right subtle deck step indicator so each stacked card reads with crisp precision */}
        <div className="hidden lg:flex items-center gap-1.5 absolute top-6 right-8 pointer-events-none select-none">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={`h-1.5 rounded-full transition-all ${
                dot === index
                  ? "w-6 bg-[#0040c1]"
                  : dot < index
                  ? "w-2 bg-[#93b4ff]"
                  : "w-2 bg-[#dbe7ff]"
              }`}
            />
          ))}
        </div>

        {children}

        {/* Soft atmospheric depth veil that gently dims receding cards behind incoming cards */}
        {!isLast && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: veilOpacity }}
            className="hidden lg:block pointer-events-none absolute inset-0 rounded-[32px] bg-[#dbe7ff]"
          />
        )}
      </motion.div>
    </div>
  );
}

export default function BenefitsSection() {
  const [shifted, setShifted] = useState(false);
  const [cefrIndex, setCefrIndex] = useState(3); // B2 default
  const activeCefr = CEFR_LEVELS[cefrIndex];

  const deckRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ["start start", "end end"],
  });

  const smoothDeckProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  return (
    <section className="bg-white py-24 sm:py-32 px-6">
      <div className="max-w-[1220px] mx-auto">
        {/* Centered Fizens Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 lg:mb-20">
          <FizensReveal y={24} blur={false}>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
              Benefit
            </p>
          </FizensReveal>
          <MaskedTextReveal
            text="Experience a Smarter Standard of Coaching"
            className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1] mb-4"
          />
          <FizensReveal delay={0.12} y={32}>
            <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
              Built around fluid schedules, visible CEFR milestones, and unhurried 1-on-1 attention.
            </p>
          </FizensReveal>
        </div>

        {/* TRUE PARENT-TRACKED FIZENS STICKY STACKING DECK */}
        <div ref={deckRef} className="relative lg:pb-[20vh]">
          {/* STACK CARD 1: Time & Scheduling Control */}
          <StackingBenefitCard index={0} deckProgress={smoothDeckProgress}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Luminous Soft-Blue Framed UI Showcase with Selective Mesh Grid */}
              <div className="lg:col-span-6">
                <div className="rounded-[26px] fizens-ice-mesh-grid p-5 sm:p-7">
                  <div className="rounded-[22px] bg-white p-5 sm:p-6 shadow-[0_18px_42px_rgba(0,64,193,0.12)] space-y-5">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#171717]">
                        <Calendar size={15} className="text-[#0040c1]" />
                        <span>1-Tap Slot Shift</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShifted((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0040c1] hover:bg-[#003399] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <motion.span
                          animate={{ rotate: shifted ? 180 : 0 }}
                          transition={{ type: "spring", stiffness: 320, damping: 24 }}
                          className="inline-flex"
                        >
                          <RefreshCw size={13} />
                        </motion.span>
                        <span>{shifted ? "Restore Slot" : "Shift to Friday"}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <motion.div
                        animate={{
                          scale: !shifted ? 1 : 0.96,
                          opacity: !shifted ? 1 : 0.52,
                        }}
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className={`rounded-2xl p-4 border transition-colors ${
                          !shifted
                            ? "bg-[#eff4ff] border-[#0040c1]"
                            : "bg-[#fafafa] border-[#e5e7eb]"
                        }`}
                      >
                        <p className="text-[11px] font-medium text-[#52525b] mb-1">
                          Original Slot
                        </p>
                        <p className="font-heading text-base font-medium text-[#171717]">
                          Thu · 03:00 PM
                        </p>
                        <p className="text-xs text-[#52525b] mt-1">
                          Spanish 1-on-1 · 60 min
                        </p>
                      </motion.div>

                      <motion.div
                        animate={{
                          scale: shifted ? 1 : 0.96,
                          opacity: shifted ? 1 : 0.52,
                        }}
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className={`rounded-2xl p-4 border transition-colors ${
                          shifted
                            ? "bg-[#eff4ff] border-[#0040c1]"
                            : "bg-[#fafafa] border-[#e5e7eb]"
                        }`}
                      >
                        <p className="text-[11px] font-medium text-[#0040c1] mb-1">
                          Shifted Slot (Free)
                        </p>
                        <p className="font-heading text-base font-medium text-[#171717]">
                          Fri · 06:00 PM
                        </p>
                        <p className="text-xs text-[#52525b] mt-1">
                          {shifted ? "Meet link updated" : "Free reschedule"}
                        </p>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Fizens Kicker + Display Headline + Checkmarks */}
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-semibold text-[#0040c1]">
                  01 · Time &amp; Flexibility
                </p>
                <h3 className="font-heading text-3xl sm:text-4xl font-medium text-[#171717] leading-[1.15] tracking-[-0.025em]">
                  Save your time and schedule around real life
                </h3>
                <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
                  Reserve open windows in West Africa Time or shift any paid session up to 24 hours ahead with one tap—no email chains, no forfeited credits.
                </p>
                <ul className="space-y-3 pt-1">
                  <li className="flex items-center gap-3 text-sm text-[#3f3f46]">
                    <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <CheckCircle2 size={15} />
                    </span>
                    <span>24-hour penalty-free rescheduling on every paid lesson.</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-[#3f3f46]">
                    <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <CheckCircle2 size={15} />
                    </span>
                    <span>Calendar invite and private Google Meet link update instantly.</span>
                  </li>
                </ul>
              </div>
            </div>
          </StackingBenefitCard>

          <div aria-hidden="true" className="h-8 lg:h-[34vh]" />

          {/* STACK CARD 2: Measurable CEFR Growth */}
          <StackingBenefitCard index={1} deckProgress={smoothDeckProgress}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Vibrant Electric Cobalt Mesh-Grid Framed CEFR Growth Widget */}
              <div className="lg:col-span-6">
                <div className="rounded-[26px] fizens-cobalt-grid-bg p-5 sm:p-7">
                  <div className="rounded-[22px] bg-white p-5 sm:p-6 shadow-[0_20px_48px_rgba(0,22,74,0.22)] space-y-5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#171717]">
                        CEFR Fluency Trajectory
                      </span>
                      <div
                        className="inline-flex items-center gap-1 p-1 rounded-full bg-[#f3f7ff]"
                        role="tablist"
                        aria-label="CEFR fluency scale"
                      >
                        {CEFR_LEVELS.map((item, idx) => {
                          const active = cefrIndex === idx;
                          return (
                            <button
                              key={item.level}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setCefrIndex(idx)}
                              className={`relative px-2.5 py-1 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer ${
                                active
                                  ? "text-white"
                                  : "text-[#52525b] hover:text-[#171717]"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="cefr-stack-pill"
                                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-full bg-[#0040c1]"
                                />
                              )}
                              <span className="relative z-10">{item.level}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Visual Milestone Bar Graph */}
                    <div className="flex items-end gap-2.5 h-20 pt-2">
                      {CEFR_LEVELS.map((lvl, idx) => {
                        const heightPct = 28 + idx * 17;
                        const reached = idx <= cefrIndex;
                        return (
                          <button
                            key={lvl.level}
                            type="button"
                            onClick={() => setCefrIndex(idx)}
                            aria-label={`Inspect CEFR ${lvl.level}`}
                            className="flex-1 h-full flex flex-col justify-end items-center gap-1.5 cursor-pointer group"
                          >
                            <div className="w-full h-full flex items-end">
                              <motion.div
                                animate={{
                                  scaleY: heightPct / 100,
                                  opacity: reached ? 1 : 0.25,
                                }}
                                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                style={{ transformOrigin: "bottom" }}
                                className={`w-full h-full rounded-t-xl ${
                                  idx === cefrIndex
                                    ? "bg-[#0040c1]"
                                    : "bg-[#6094ff]"
                                }`}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Milestone Summary */}
                    <div className="rounded-2xl bg-[#f3f7ff] p-4 min-h-[112px]">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeCefr.level}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0040c1]">
                              CEFR {activeCefr.level} · {activeCefr.title}
                            </span>
                            <span className="font-mono text-[#52525b]">
                              {activeCefr.timeline}
                            </span>
                          </div>
                          <p className="text-xs text-[#3f3f46] leading-relaxed">
                            {activeCefr.capability}
                          </p>
                          <p className="font-mono text-[11px] text-[#0040c1]">
                            {activeCefr.dialogue}
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Copy */}
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-semibold text-[#0040c1]">
                  02 · Measurable Growth
                </p>
                <h3 className="font-heading text-3xl sm:text-4xl font-medium text-[#171717] leading-[1.15] tracking-[-0.025em]">
                  Take control of your speaking milestones
                </h3>
                <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
                  Whether preparing for TEF Express Entry, DELE B2, Goethe-Zertifikat, or international leadership rooms, every lesson tracks directly to real oral fluency.
                </p>
                <ul className="space-y-3 pt-1">
                  <li className="flex items-center gap-3 text-sm text-[#3f3f46]">
                    <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <CheckCircle2 size={15} />
                    </span>
                    <span>Live pronunciation feedback before habits set in.</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-[#3f3f46]">
                    <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <CheckCircle2 size={15} />
                    </span>
                    <span>98.4% target readiness across timed oral exam simulations.</span>
                  </li>
                </ul>
              </div>
            </div>
          </StackingBenefitCard>

          <div aria-hidden="true" className="h-8 lg:h-[34vh]" />

          {/* STACK CARD 3: Dedicated Vetted Human Coaching */}
          <StackingBenefitCard index={2} deckProgress={smoothDeckProgress}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Deep Cobalt Mesh-Grid Framed Live Coach Showcase */}
              <div className="lg:col-span-6">
                <div className="rounded-[26px] fizens-cobalt-grid-bg p-5 sm:p-7">
                  <div className="relative h-[280px] sm:h-[310px] rounded-[22px] overflow-hidden shadow-[0_20px_48px_rgba(0,18,64,0.32)]">
                    <ScrollParallax offset={32} scaleFrom={1.18} scaleTo={1.0} className="w-full h-full">
                      <div className="relative w-full h-full">
                        <Image
                          src="/images/tracks/tutor_alexander.jpg"
                          alt="Cubicle senior language coach during a private 1-on-1 session"
                          fill
                          sizes="(max-width: 1024px) 100vw, 45vw"
                          className="object-cover object-center"
                        />
                      </div>
                    </ScrollParallax>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06143f]/85 via-[#06143f]/25 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white p-4 flex items-center justify-between gap-4 shadow-lg">
                      <div>
                        <p className="font-heading text-sm font-semibold text-[#171717]">
                          70%+ Student Talk Time
                        </p>
                        <p className="text-xs text-[#52525b]">
                          Audited tutors · Private Google Meet room
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                        <Shield size={17} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Copy */}
              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs font-semibold text-[#0040c1]">
                  03 · Private Accountability
                </p>
                <h3 className="font-heading text-3xl sm:text-4xl font-medium text-[#171717] leading-[1.15] tracking-[-0.025em]">
                  100% private attention—never crowded classrooms
                </h3>
                <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
                  Every Cubicle coach passes live teaching audits and certification reviews before joining—giving you an unhurried space where you actually speak.
                </p>
                <ul className="space-y-3 pt-1">
                  <li className="flex items-center gap-3 text-sm text-[#3f3f46]">
                    <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <Shield size={14} />
                    </span>
                    <span>Vetted instructors audited for clarity, warmth, and pacing.</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-[#3f3f46]">
                    <span className="w-6 h-6 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <Sparkles size={14} />
                    </span>
                    <span>Permanent session notes and milestones archived in your portal.</span>
                  </li>
                </ul>
              </div>
            </div>
          </StackingBenefitCard>
        </div>
      </div>
    </section>
  );
}
