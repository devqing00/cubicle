"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Clock,
  MessageSquare,
  Plus,
  RefreshCw,
  Video,
  Volume2,
} from "lucide-react";
import { LANGUAGE_PRESETS, LanguageId, getLanguagePreset } from "@/lib/marketing-data";
import {
  CountUpMetric,
  FizensPillButton,
} from "@/components/motion/FizensPrimitives";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const FIZENS_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const heroBannerPhrases = [
  "LANGUAGE COACHING",
  "LIVE FLUENCY",
  "GOOGLE MEET STUDIO",
  "SPANISH · FRENCH · GERMAN · ENGLISH",
];

const learnerAvatars = [
  { src: "/images/tracks/tutor_alexander.jpg", alt: "Cubicle coach Alexander" },
  { src: "/images/tracks/spanish.jpg", alt: "Spanish fluency track" },
  { src: "/images/tracks/french.jpg", alt: "French fluency track" },
];

export default function HeroSection() {
  const [selectedLang, setSelectedLang] = useState<LanguageId>("es");
  const activePreset = getLanguagePreset(selectedLang);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollY, scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 84,
    damping: 20,
    mass: 0.45,
  });

  // Framer Motion scroll-velocity reactive skew on the giant cobalt marquee
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 35, stiffness: 260 });
  const marqueeSkew = useTransform(smoothVelocity, [-1800, 1800], [-6, 6]);

  // Dramatic Fizens scroll choreography: tilted phone straightens & zooms while columns split & banner expands
  const phoneRotate = useTransform(smoothScroll, [0, 0.85], [12, -4]);
  const phoneY = useTransform(smoothScroll, [0, 1], [0, -148]);
  const phoneScale = useTransform(smoothScroll, [0, 0.72], [1, 1.09]);
  const leftColY = useTransform(smoothScroll, [0, 1], [0, -72]);
  const leftColX = useTransform(smoothScroll, [0, 1], [0, -52]);
  const rightColY = useTransform(smoothScroll, [0, 1], [0, -108]);
  const rightColX = useTransform(smoothScroll, [0, 1], [0, 52]);
  const bannerScale = useTransform(smoothScroll, [0, 0.72], [0.93, 1.03]);
  const bannerY = useTransform(smoothScroll, [0, 1], [0, -34]);
  const bannerTextShift = useTransform(smoothScroll, [0, 1], [0, -540]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative bg-white pt-20 sm:pt-24 pb-14 overflow-x-clip"
    >
      {/* Selective organic mesh-masked architectural grid pockets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 h-[560px] fizens-grid-bg"
      />

      <div className="relative max-w-[1260px] mx-auto px-6">
        {/* Fizens Iconic 3-Column Editorial Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-start">
          {/* LEFT COLUMN: 3-Line Masked Editorial Headline + Fizens Pill-Arrow CTA */}
          <motion.div
            style={{ y: leftColY, x: leftColX }}
            className="lg:col-span-4 pt-2 lg:pt-6 space-y-8 relative z-20 will-change-transform"
          >
            <h1 className="font-heading text-[2.5rem] sm:text-[3.15rem] xl:text-[3.35rem] font-medium text-[#171717] leading-[1.09] tracking-[-0.03em]">
              <motion.span
                initial={{ y: 28, rotate: 1.5 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{ duration: 0.72, delay: 0.08, ease: FIZENS_EASE }}
                className="block whitespace-nowrap pb-1 origin-bottom-left will-change-transform"
              >
                Start Speaking
              </motion.span>
              <motion.span
                initial={{ y: 34, rotate: 1.5 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{ duration: 0.72, delay: 0.16, ease: FIZENS_EASE }}
                className="block whitespace-nowrap pb-1 origin-bottom-left will-change-transform"
              >
                Any Language
              </motion.span>
              <motion.span
                initial={{ y: 40, rotate: 1.5 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{ duration: 0.72, delay: 0.24, ease: FIZENS_EASE }}
                className="flex items-center gap-3 text-[#52525b] whitespace-nowrap pb-1 origin-bottom-left will-change-transform"
              >
                <span
                  aria-hidden="true"
                  className="inline-block w-10 sm:w-14 h-[1.5px] bg-[#d4d4d8] shrink-0"
                />
                <span>With Ease</span>
              </motion.span>
            </h1>

            <motion.div
              initial={{ y: 20, scale: 0.94 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.42, ease: FIZENS_EASE }}
              className="flex flex-wrap items-center gap-5"
            >
              <FizensPillButton
                href="/signup?redirect=/dashboard/book"
                label="Get Started Free"
                variant="ice"
              />
            </motion.div>
          </motion.div>

          {/* CENTER COLUMN: Tilted Floating Titanium Phone Straddling the Cobalt Banner */}
          <div className="lg:col-span-4 flex justify-center relative z-30 lg:-mb-28" style={{ perspective: 1200 }}>
            <motion.div
              initial={{ y: 34, scale: 0.94 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ duration: 0.82, delay: 0.16, ease: FIZENS_EASE }}
              className="will-change-transform w-[296px] sm:w-[318px]"
            >
              <motion.div
                style={{ rotate: phoneRotate, y: phoneY, scale: phoneScale }}
                className="will-change-transform"
              >
                <div className="fizens-float-slow">
              {/* Layered Dark Titanium Bezel */}
              <div className="relative rounded-[48px] bg-gradient-to-b from-[#2a2f3d] via-[#121622] to-[#1e2433] p-[10px] shadow-[0_36px_80px_rgba(0,30,96,0.28),0_12px_24px_rgba(15,23,42,0.14)] ring-1 ring-black/20">
                {/* Side hardware button details */}
                <div
                  aria-hidden="true"
                  className="absolute -right-[3px] top-28 w-[3px] h-14 rounded-r-sm bg-[#3b4254]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -left-[3px] top-24 w-[3px] h-9 rounded-l-sm bg-[#3b4254]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -left-[3px] top-36 w-[3px] h-9 rounded-l-sm bg-[#3b4254]"
                />

                {/* Inner Pure White Screen */}
                <div className="rounded-[38px] bg-white overflow-hidden px-4 pt-3 pb-4 text-[#171717]">
                  {/* iOS Status Bar + Dynamic Island */}
                  <div className="flex items-center justify-between px-2 mb-3.5 text-[11px] font-medium text-[#171717]">
                    <span className="tabular-nums">9:41</span>
                    <div
                      aria-hidden="true"
                      className="w-[74px] h-[20px] rounded-full bg-[#0f172a]"
                    />
                    <span className="font-mono text-[10px] text-[#52525b]">5G</span>
                  </div>

                  {/* Greeting + Tutor Avatar */}
                  <div className="flex items-center justify-between px-1 mb-3.5">
                    <div>
                      <p className="text-[10px] text-[#71717a] leading-tight">
                        Good morning,
                      </p>
                      <p className="font-heading text-sm font-semibold text-[#171717]">
                        Tunde A.
                      </p>
                    </div>
                    <div className="relative w-8 h-8 rounded-full overflow-hidden ring-2 ring-[#eff4ff] shrink-0">
                      <Image
                        src="/images/tracks/tutor_alexander.jpg"
                        alt="Assigned language tutor"
                        fill
                        sizes="32px"
                        priority
                        className="object-cover"
                      />
                    </div>
                  </div>

                  {/* Interactive Language Track Pills (mirrors Fizens USD/IDR switcher) */}
                  <div
                    className="flex items-center justify-between gap-1 mb-3.5 px-0.5"
                    role="tablist"
                    aria-label="Preview language tracks"
                  >
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#f4f7fc]">
                      {LANGUAGE_PRESETS.map((preset) => {
                        const isActive = preset.id === selectedLang;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setSelectedLang(preset.id)}
                            className={`relative px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide transition-colors cursor-pointer ${
                              isActive
                                ? "text-white"
                                : "text-[#52525b] hover:text-[#171717]"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="hero-phone-lang-tab"
                                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-full bg-[#0040c1]"
                              />
                            )}
                            <span className="relative z-10">{preset.id.toUpperCase()}</span>
                          </button>
                        );
                      })}
                    </div>
                    <Link
                      href="/signup?redirect=/dashboard/book"
                      className="text-[10px] font-medium text-[#0040c1] hover:underline whitespace-nowrap"
                    >
                      + Book Slot
                    </Link>
                  </div>

                  {/* Signature Electric Cobalt Live Session Pass Card */}
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activePreset.id}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: FIZENS_EASE }}
                      className="relative rounded-[20px] bg-gradient-to-br from-[#071f66] via-[#0040c1] to-[#3478ff] text-white p-4 mb-4 overflow-hidden shadow-[0_14px_28px_rgba(0,64,193,0.28)]"
                    >
                      {/* Geometric diagonal sheen like Fizens Card */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-6 -top-8 w-28 h-44 rotate-[18deg] bg-white/12"
                      />
                      <div className="relative z-10 flex items-center justify-between text-[10px] text-blue-100 mb-3">
                        <span className="font-medium">Cubicle Studio</span>
                        <span className="font-mono">{activePreset.levelRange}</span>
                      </div>
                      <p className="relative z-10 font-heading text-lg font-semibold leading-tight mb-1">
                        {activePreset.trackName}
                      </p>
                      <p className="relative z-10 text-[11px] text-blue-100/90 line-clamp-1 mb-3">
                        &ldquo;{activePreset.sampleLine}&rdquo;
                      </p>
                      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-blue-200 pt-2 border-t border-white/15">
                        <span className="truncate">{activePreset.roomCode}</span>
                        <span className="shrink-0 ml-2">60m</span>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* 3 Circular Quick-Action Buttons (mirrors Top-up / Withdraw / Transfer) */}
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-9 h-9 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center">
                        <Video size={14} />
                      </span>
                      <span className="text-[10px] text-[#52525b] font-medium">Meet</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-9 h-9 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center">
                        <Volume2 size={14} />
                      </span>
                      <span className="text-[10px] text-[#52525b] font-medium">Cadence</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-9 h-9 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center">
                        <RefreshCw size={14} />
                      </span>
                      <span className="text-[10px] text-[#52525b] font-medium">Shift</span>
                    </div>
                  </div>

                  {/* Upcoming Sessions Feed (mirrors Fizens Transactions feed) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[11px] font-semibold text-[#171717]">
                        Upcoming
                      </span>
                      <span className="text-[10px] font-medium text-[#0040c1]">
                        Today
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f7f9ff] p-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-[#171717] text-white flex items-center justify-center shrink-0">
                          <Calendar size={12} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#171717] truncate">
                            {activePreset.label} 1-on-1
                          </p>
                          <p className="text-[9px] text-[#71717a] truncate">
                            {activePreset.focusTag}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[10px] font-semibold text-[#0040c1]">14:30</p>
                        <p className="text-[9px] text-[#71717a]">WAT</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#fafafa] p-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-[#eff4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                          <MessageSquare size={12} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#171717] truncate">
                            WhatsApp Recap
                          </p>
                          <p className="text-[9px] text-[#71717a] truncate">
                            Say &ldquo;{activePreset.pitfallRight}&rdquo;
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[10px] font-semibold text-emerald-600">Saved</p>
                        <p className="text-[9px] text-[#71717a]">Notes</p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Dock */}
                  <div className="mt-3 pt-2.5 border-t border-[#f1f5f9] flex items-center justify-around text-[#94a3b8]">
                    <Clock size={13} className="text-[#0040c1]" />
                    <span className="w-8 h-8 rounded-full bg-[#0040c1] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(0,64,193,0.35)]">
                      <Video size={13} />
                    </span>
                    <MessageSquare size={13} />
                  </div>
                </div>
              </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Cobalt Crosshair Accent + Editorial Subcopy + Avatar Stack Metric */}
          <motion.div
            style={{ y: rightColY, x: rightColX }}
            className="lg:col-span-4 pt-2 lg:pt-6 lg:pl-8 flex flex-col justify-between gap-10 lg:gap-16 relative z-20 will-change-transform"
          >
            <motion.div
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.68, delay: 0.22, ease: FIZENS_EASE }}
              className="space-y-5"
            >
              {/* Fizens Signature Thin Cobalt + Crosshair */}
              <motion.div
                aria-hidden="true"
                initial={{ rotate: -90, scale: 0.72 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.26, ease: FIZENS_EASE }}
                className="w-9 h-9 flex items-center justify-center text-[#0040c1]"
              >
                <Plus size={30} strokeWidth={1.15} />
              </motion.div>

              <p className="text-[15px] sm:text-base text-[#3f3f46] leading-relaxed max-w-xs">
                Trade passive streaks for real conversation. Book vetted 1-on-1 tutors on Google Meet with no subscriptions.
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 22 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.68, delay: 0.36, ease: FIZENS_EASE }}
              className="space-y-3"
            >
              <div className="flex items-center gap-3.5">
                {/* Overlapping Circular Avatars */}
                <div className="flex items-center -space-x-2.5">
                  {learnerAvatars.map((avatar) => (
                    <div
                      key={avatar.src}
                      className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-white bg-[#eff4ff]"
                    >
                      <Image
                        src={avatar.src}
                        alt={avatar.alt}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="font-heading text-3xl sm:text-[34px] font-medium text-[#171717] tracking-[-0.03em] leading-none">
                  <CountUpMetric target={1250} suffix="+" />
                </div>
              </div>

              <p className="text-xs text-[#71717a] leading-relaxed max-w-[230px]">
                Live 1-on-1 spoken hours completed by global learners across 4 language tracks.
              </p>
            </motion.div>
          </motion.div>
        </div>

        {/* FIZENS SIGNATURE GIANT ELECTRIC COBALT KINETIC BANNER */}
        <motion.div
          style={{ scale: bannerScale, y: bannerY }}
          className="will-change-transform relative z-10 mt-8 lg:mt-4 rounded-[32px] fizens-cobalt-grid-bg overflow-hidden pt-14 sm:pt-20 lg:pt-28 pb-9 sm:pb-11 shadow-[0_28px_70px_rgba(0,64,193,0.24)]"
        >
          {/* Giant Kinetic Uppercase Marquee with scroll-velocity skew & horizontal boost */}
          <div className="overflow-hidden select-none">
            <motion.div style={{ x: bannerTextShift, skewX: marqueeSkew }} className="will-change-transform">
              <div className="fizens-marquee-hero flex items-center gap-12">
                {[...heroBannerPhrases, ...heroBannerPhrases].map((phrase, idx) => (
                  <div
                    key={`${phrase}-${idx}`}
                    className="flex items-center gap-12 shrink-0"
                  >
                    <span className="font-heading text-[54px] sm:text-[86px] lg:text-[118px] font-semibold leading-none tracking-[-0.03em] text-[#8db4ff]/45 uppercase whitespace-nowrap">
                      {phrase}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-heading text-4xl sm:text-6xl text-white/25"
                    >
                      /
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Crisp Hairline Footer inside Cobalt Banner */}
          <div className="mt-7 mx-6 sm:mx-10 pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-100/85">
            <span>
              Complimentary 30-minute diagnostic session · Instant Google Meet room
            </span>
            <Link
              href="/how-it-works"
              className="font-medium text-white hover:underline whitespace-nowrap shrink-0"
            >
              See how coaching works →
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
