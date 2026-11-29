"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Calendar,
  Check,
  Clock,
  Layers,
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Video,
  Volume2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { LANGUAGE_PRESETS, LanguageId, getLanguagePreset } from "@/lib/marketing-data";
import {
  FizensPillButton,
  FizensReveal,
  MaskedTextReveal,
  ScrollKineticBand,
  ScrollParallax,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

const bookingSlots = [
  { id: "slot-1", short: "10:00", day: "Thu, Aug 14", time: "10:00 AM WAT", room: "meet.google.com/cub-thu-10" },
  { id: "slot-2", short: "14:30", day: "Thu, Aug 14", time: "02:30 PM WAT", room: "meet.google.com/cub-thu-14" },
  { id: "slot-3", short: "17:00", day: "Fri, Aug 15", time: "05:00 PM WAT", room: "meet.google.com/cub-fri-17" },
];

const extraCapabilities = [
  {
    icon: ShieldCheck,
    title: "No Lock-In",
    description: "Pay per session or save 10% on 4-class packs—no auto-renewals.",
  },
  {
    icon: RefreshCw,
    title: "24-Hour Free Shift",
    description: "Move any paid lesson with one tap up to 24 hours ahead.",
  },
  {
    icon: Layers,
    title: "CEFR A1–C1",
    description: "Structured milestones tailored to DELE, TEF, Goethe, or boardrooms.",
  },
  {
    icon: Video,
    title: "Instant Meet Room",
    description: "Private browser video link generated the moment you confirm.",
  },
  {
    icon: Clock,
    title: "30, 60, or 90 Min",
    description: "Pick the exact immersion length that fits your week.",
  },
];

export default function FeaturesBentoSection() {
  const [selectedSlotId, setSelectedSlotId] = useState("slot-2");
  const [labLang, setLabLang] = useState<LanguageId>("es");
  const [isPlayingCadence, setIsPlayingCadence] = useState(false);
  const [waveBars, setWaveBars] = useState([16, 30, 20, 36, 26, 38, 18, 32, 24, 34]);

  const activeSlot = bookingSlots.find((s) => s.id === selectedSlotId) || bookingSlots[1];
  const activePreset = getLanguagePreset(labLang);

  useEffect(() => {
    if (!isPlayingCadence) return;
    const timer = setInterval(() => {
      setWaveBars((prev) => prev.map((_, idx) => 10 + ((idx * 13 + Date.now()) % 28)));
    }, 140);
    return () => clearInterval(timer);
  }, [isPlayingCadence]);

  return (
    <section id="features" className="bg-white py-24 sm:py-32 px-6">
      <div className="max-w-[1220px] mx-auto">
        {/* Fizens Centered Editorial Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <FizensReveal y={26} blur={false}>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
              Key Features
            </p>
          </FizensReveal>
          <MaskedTextReveal
            text="Explore Our Standout Features"
            className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1] mb-4"
          />
          <FizensReveal delay={0.12} y={32}>
            <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
              Built to keep every minute focused on speaking—eliminating calendar friction, software installs, and rigid courseware.
            </p>
          </FizensReveal>
        </div>

        {/* FIZENS 2x2 LUMINOUS ICE-BLUE SHOWCASE BENTO GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
          {/* CARD 1 (Top-Left): Floating Tilted Royal Cobalt Session Pass + Orbiting Time Orbs */}
          <ScrollScaleReveal yOffset={94} xOffset={-36} minScale={0.86} rotateFrom={-3.2} rotateXFrom={14} className="flex">
            <div className="relative w-full rounded-[32px] bg-[#f3f7ff] p-8 sm:p-10 flex flex-col justify-between min-h-[470px] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 fizens-grid-bg"
              />

              {/* Floating Tilted Cobalt Pass Visual Stage */}
              <div className="relative z-10 flex flex-col items-center pt-2 pb-6">
                <ScrollParallax
                  offset={62}
                  rotateFrom={-14}
                  rotateTo={7}
                  rotateYFrom={-16}
                  rotateYTo={10}
                  scaleFrom={0.9}
                  scaleTo={1.08}
                  className="w-full max-w-[330px]"
                >
                  <motion.div
                    whileHover={{ rotate: 1, y: -6, scale: 1.03 }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                    className="fizens-float-slow w-full -rotate-[4deg] rounded-[24px] bg-gradient-to-br from-[#071b59] via-[#0040c1] to-[#387bff] text-white p-6 shadow-[0_28px_64px_rgba(0,64,193,0.28)] relative overflow-hidden"
                  >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-10 w-36 h-56 rotate-[20deg] bg-white/12"
                  />
                  <div className="relative z-10 flex items-center justify-between text-xs text-blue-100 mb-5">
                    <span className="font-medium inline-flex items-center gap-1.5">
                      <Video size={14} />
                      Cubicle Pass
                    </span>
                    <span className="font-mono">{activeSlot.day}</span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSlot.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="relative z-10"
                    >
                      <p className="font-heading text-2xl sm:text-[26px] font-semibold tracking-tight mb-1">
                        {activeSlot.time}
                      </p>
                      <p className="font-mono text-xs text-blue-200 truncate">
                        {activeSlot.room}
                      </p>
                    </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </ScrollParallax>

                {/* 3 Orbiting White Circular Interactive Slot Switcher Orbs (mirrors Fizens orbiting icon orbs) */}
                <div className="relative z-20 flex items-center justify-center gap-6 sm:gap-9 mt-6">
                  {bookingSlots.map((slot, idx) => {
                    const isSelected = slot.id === selectedSlotId;
                    const verticalNudge = idx === 1 ? "translate-y-2.5" : "-translate-y-1";
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        aria-label={`Select slot ${slot.time}`}
                        className={`group flex flex-col items-center gap-1.5 cursor-pointer transition-transform ${verticalNudge}`}
                      >
                        <span
                          className={`w-13 h-13 rounded-full flex items-center justify-center text-xs font-mono font-semibold transition-all duration-200 ${
                            isSelected
                              ? "bg-[#0040c1] text-white shadow-[0_12px_28px_rgba(0,64,193,0.34)] scale-110"
                              : "bg-white text-[#0040c1] shadow-[0_10px_24px_rgba(0,64,193,0.1)] hover:scale-105"
                          }`}
                        >
                          {isSelected ? <Check size={16} /> : slot.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Copy Anchored Bottom-Left */}
              <div className="relative z-10 pt-4">
                <h3 className="font-heading text-2xl font-medium text-[#171717] mb-2">
                  Instant Live Slot Booking
                </h3>
                <p className="text-sm text-[#52525b] max-w-md leading-relaxed">
                  Tap an open time in your zone and receive a private Google Meet link and calendar invite in ten seconds.
                </p>
              </div>
            </div>
          </ScrollScaleReveal>

          {/* CARD 2 (Top-Right): Title Top-Left + Stacked Overlapping Floating White Recap Cards with Scroll Fan-Out */}
          <ScrollScaleReveal yOffset={114} xOffset={36} minScale={0.86} rotateFrom={3.2} rotateXFrom={14} className="flex">
            <div className="relative w-full rounded-[32px] bg-[#f3f7ff] p-8 sm:p-10 flex flex-col justify-between min-h-[470px] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 fizens-grid-bg"
              />

              {/* Copy Top-Left (mirrors Fizens Card 2) */}
              <div className="relative z-10">
                <h3 className="font-heading text-2xl font-medium text-[#171717] mb-2">
                  WhatsApp Coaching Loop
                </h3>
                <p className="text-sm text-[#52525b] max-w-md leading-relaxed">
                  Every session closes with concise phrasing corrections, audio prompts, and tailored milestones sent straight to your phone.
                </p>
              </div>

              {/* Stacked Floating Overlapping Cards Visual with Dramatic Layered Scroll Fan-Out */}
              <div className="relative z-10 mt-8 mb-4 flex flex-col items-center">
                {/* Front Sharp Floating Card */}
                <ScrollParallax offset={52} rotateFrom={-6} rotateTo={3} className="relative z-30 w-full max-w-[390px]">
                  <motion.div
                    whileHover={{ y: -6, scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                    className="w-full rounded-[22px] bg-white p-5 flex items-center justify-between gap-4 shadow-[0_24px_54px_rgba(0,64,193,0.14)]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-12 h-12 rounded-2xl bg-[#8cb5ff] text-white flex items-center justify-center shrink-0">
                        <MessageSquare size={22} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-heading text-base font-semibold text-[#0040c1] truncate">
                          Spanish B1 Recap
                        </p>
                        <p className="text-xs text-[#71717a] truncate">
                          Swap &ldquo;yo sabo&rdquo; → &ldquo;yo sé&rdquo;
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-heading text-base font-semibold text-[#0040c1]">
                        12 Notes
                      </p>
                      <p className="text-xs text-[#71717a]">+5 new</p>
                    </div>
                  </motion.div>
                </ScrollParallax>

                {/* Second Slightly Receded Card */}
                <ScrollParallax offset={14} rotateFrom={5} rotateTo={-3} className="relative z-20 -mt-3 w-[88%] max-w-[344px]">
                  <div className="w-full rounded-[20px] bg-white p-4 flex items-center justify-between gap-3 shadow-[0_18px_40px_rgba(0,64,193,0.11)]">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-[#a4c5ff] text-white flex items-center justify-center shrink-0">
                        <Calendar size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-heading text-sm font-semibold text-[#0040c1] truncate">
                          French TEF Drill
                        </p>
                        <p className="text-[11px] text-[#71717a] truncate">
                          Audio prompt · 2m 15s
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-heading text-sm font-semibold text-[#0040c1]">
                        84%
                      </p>
                      <p className="text-[11px] text-[#71717a]">Ready</p>
                    </div>
                  </div>
                </ScrollParallax>

                {/* Third Soft Cobalt Ambient Base Plate */}
                <ScrollParallax offset={-30} rotateFrom={-4} rotateTo={4} className="relative z-10 -mt-3 w-[70%] max-w-[270px]">
                  <div
                    aria-hidden="true"
                    className="w-full h-11 rounded-[18px] bg-[#b5d0ff]"
                  />
                </ScrollParallax>
              </div>
            </div>
          </ScrollScaleReveal>

          {/* CARD 3 (Bottom-Left): Title Top-Left + Scroll-Straightening Angled Dark-Bezel Phonetics Lab Phone */}
          <ScrollScaleReveal yOffset={94} xOffset={-32} minScale={0.86} rotateFrom={-2.8} rotateXFrom={14} className="flex">
            <div className="relative w-full rounded-[32px] bg-[#f3f7ff] p-8 sm:p-10 min-h-[470px] overflow-hidden flex flex-col justify-between gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 fizens-grid-bg"
              />

              {/* Top-Left Title + Interactive Controls */}
              <div className="relative z-20 max-w-xs space-y-4">
                <div>
                  <h3 className="font-heading text-2xl font-medium text-[#171717] mb-2">
                    Phonetics &amp; Nuance Lab
                  </h3>
                  <p className="text-sm text-[#52525b] leading-relaxed">
                    Inspect live native phrasing, IPA rhythm, and learner-trap fixes across all four Cubicle tracks.
                  </p>
                </div>

                {/* Interactive Cadence Playback Control */}
                <button
                  type="button"
                  onClick={() => setIsPlayingCadence((p) => !p)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isPlayingCadence
                      ? "bg-[#0040c1] text-white shadow-[0_8px_20px_rgba(0,64,193,0.28)]"
                      : "bg-white text-[#0040c1] shadow-[0_6px_18px_rgba(0,64,193,0.08)] hover:bg-[#eff4ff]"
                  }`}
                >
                  {isPlayingCadence ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isPlayingCadence ? "Pause Sample" : "Preview Sample"}</span>
                </button>
              </div>

              {/* Angled Dark-Bezel Phone Preview Rising & Straightening on Scroll */}
              <ScrollParallax
                offset={84}
                rotateFrom={19}
                rotateTo={-3}
                scaleFrom={0.88}
                scaleTo={1.06}
                className="relative z-20 lg:absolute lg:-bottom-12 lg:right-6 w-full max-w-[310px] mx-auto lg:mx-0"
              >
                <div className="rounded-[38px] bg-[#121622] p-[9px] shadow-[0_28px_60px_rgba(0,30,96,0.24)]">
                  <div className="rounded-[30px] bg-white p-4 space-y-3.5">
                    <div className="flex items-center justify-between text-[10px] font-medium text-[#171717] px-1">
                      <span>9:41</span>
                      <span className="w-14 h-4 rounded-full bg-[#121622]" />
                      <span>HD</span>
                    </div>

                    <p className="text-center font-heading text-sm font-semibold text-[#171717]">
                      Your Fluency Lab
                    </p>

                    {/* Language Tabs */}
                    <div
                      className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#f3f7ff]"
                      role="tablist"
                      aria-label="Language lab switcher"
                    >
                      {LANGUAGE_PRESETS.map((lang) => {
                        const active = lang.id === labLang;
                        return (
                          <button
                            key={lang.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              setLabLang(lang.id);
                              setIsPlayingCadence(false);
                            }}
                            className={`py-1.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? "bg-[#0040c1] text-white shadow-sm"
                                : "text-[#52525b] hover:text-[#171717]"
                            }`}
                          >
                            {lang.id.toUpperCase()}
                          </button>
                        );
                      })}
                    </div>

                    {/* Floating Luminous Cobalt Cadence Card inside Phone */}
                    <div className="rounded-2xl bg-gradient-to-br from-[#6ca0ff] via-[#3a7bff] to-[#0040c1] text-white p-4 space-y-3 shadow-[0_14px_30px_rgba(0,64,193,0.28)]">
                      <div className="flex items-center justify-between text-[10px] text-blue-100">
                        <span className="font-medium inline-flex items-center gap-1">
                          <Volume2 size={12} />
                          {activePreset.focusTag}
                        </span>
                        <span className="font-mono">
                          {isPlayingCadence ? "Active" : "Live"}
                        </span>
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.p
                          key={activePreset.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="text-xs font-medium leading-snug"
                        >
                          &ldquo;{activePreset.sampleLine}&rdquo;
                        </motion.p>
                      </AnimatePresence>

                      {/* GPU-accelerated Living Cadence Waveform */}
                      <div className="flex items-end justify-between gap-1 h-8 pt-1" aria-hidden="true">
                        {waveBars.map((h, i) => (
                          <span
                            key={i}
                            className={`flex-1 h-7 rounded-full bg-white/90 origin-bottom ${
                              isPlayingCadence
                                ? "transition-transform duration-150"
                                : "fizens-wave-idle"
                            }`}
                            style={
                              isPlayingCadence
                                ? { transform: `scaleY(${Math.min(1, h / 36)})` }
                                : { animationDelay: `${i * 110}ms` }
                            }
                          />
                        ))}
                      </div>

                      <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[10px] text-blue-100">
                        <span className="line-through opacity-75">
                          {activePreset.pitfallWrong}
                        </span>
                        <span className="font-semibold text-white">
                          {activePreset.pitfallRight}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollParallax>
            </div>
          </ScrollScaleReveal>

          {/* CARD 4 (Bottom-Right): Pure Electric Cobalt Mesh-Grid Card with Unboxed Orbital Scroll Emblem */}
          <ScrollScaleReveal yOffset={114} xOffset={32} minScale={0.86} rotateFrom={2.8} rotateXFrom={14} className="flex">
            <div className="relative w-full rounded-[32px] fizens-cobalt-grid-bg text-white p-8 sm:p-10 flex flex-col justify-between min-h-[470px] overflow-hidden shadow-[0_24px_64px_rgba(0,64,193,0.24)]">
              {/* Oversized Unboxed Crisp White Cubicle Mark with Dramatic Scroll Rotation & Scale */}
              <div className="flex justify-end pr-2 pt-2">
                <ScrollParallax offset={46} rotateFrom={-40} rotateTo={36} scaleFrom={0.8} scaleTo={1.15}>
                  <motion.div
                    whileHover={{ rotate: 14, scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center"
                  >
                    <Image
                      src="/images/cubicle_logo_white.png"
                      alt="Cubicle Emblem"
                      width={96}
                      height={101}
                      style={{ width: "96px", height: "101px" }}
                      className="object-contain drop-shadow-[0_14px_30px_rgba(0,18,64,0.34)]"
                    />
                  </motion.div>
                </ScrollParallax>
              </div>

              {/* Bold White Display Heading + Fizens White Pill-Arrow CTA Bottom-Left */}
              <div className="relative z-10 space-y-6 pt-10">
                <div className="space-y-3">
                  <h3 className="font-heading text-3xl sm:text-4xl font-medium text-white leading-[1.12] tracking-[-0.025em]">
                    Start Speaking Free
                  </h3>
                  <p className="text-sm sm:text-base text-blue-100 max-w-sm leading-relaxed">
                    Book your free 30-minute trial lesson live on Google Meet—no card required.
                  </p>
                </div>

                <div>
                  <FizensPillButton
                    href="/signup?redirect=/dashboard/book"
                    label="Claim Free Trial"
                    variant="white"
                  />
                </div>
              </div>
            </div>
          </ScrollScaleReveal>
        </div>

        {/* Fizens "...and more additional features" Wave-Staggered Strip */}
        <div>
          <FizensReveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <h3 className="font-heading text-2xl sm:text-3xl font-medium text-[#171717]">
              ...built around real weekly momentum
            </h3>
            <span className="text-xs text-[#71717a]">Included with every Cubicle account</span>
          </FizensReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {extraCapabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <ScrollScaleReveal
                  key={cap.title}
                  yOffset={48 + Math.abs(idx - 2) * 28}
                  minScale={0.86}
                  rotateFrom={(idx - 2) * 2.2}
                  rotateXFrom={10}
                  className="flex"
                >
                  <div className="swiss-lift w-full rounded-[22px] bg-[#f7f9ff] hover:bg-[#eff4ff] p-5 space-y-3 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-white text-[#0040c1] shadow-[0_6px_16px_rgba(0,64,193,0.08)] flex items-center justify-center">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4 className="font-heading text-base font-medium text-[#171717] mb-1">
                        {cap.title}
                      </h4>
                      <p className="text-xs text-[#52525b] leading-relaxed">{cap.description}</p>
                    </div>
                  </div>
                </ScrollScaleReveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fizens Iconic Opposing Dual-Row Kinetic Scroll Typography Band (mirrors VARIETY / FEATURES) */}
      <ScrollKineticBand topWord="FLUENCY" bottomWord="UNBOUND" />
    </section>
  );
}
