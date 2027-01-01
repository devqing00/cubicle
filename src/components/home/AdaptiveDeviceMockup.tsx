"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Settings,
  Video,
  Volume2,
  Wifi,
} from "@/components/ui/CubicleIcons";
import {
  LANGUAGE_PRESETS,
  LanguageId,
  LanguagePreset,
  getLanguagePreset,
} from "@/lib/marketing-data";
import { CUBICLE_EASE } from "@/components/home/HomePrimitives";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function TrackTabs({
  selectedLang,
  onSelect,
  layoutId,
  compact = false,
}: {
  selectedLang: LanguageId;
  onSelect: (id: LanguageId) => void;
  layoutId: string;
  compact?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label="Preview language tracks"
      className={`inline-flex items-center gap-0.5 rounded-full bg-white/[0.08] border border-white/10 ${
        compact ? "p-0.5" : "p-1"
      }`}
    >
      {LANGUAGE_PRESETS.map((preset) => {
        const isActive = preset.id === selectedLang;
        return (
          <button
            key={preset.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(preset.id)}
            className={`relative rounded-full font-mono font-semibold transition-colors cursor-pointer ${
              compact ? "px-2.5 py-1 text-[10px]" : "px-2.5 py-1 text-[11px]"
            } ${isActive ? "text-white" : "text-blue-100/70 hover:text-white"}`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
                className="absolute inset-0 rounded-full cubicle-surface-cobalt"
              />
            )}
            <span className="relative z-10 uppercase">{preset.id}</span>
          </button>
        );
      })}
    </div>
  );
}

function LiveLessonBody({
  preset,
  compact = false,
}: {
  preset: LanguagePreset;
  compact?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={compact ? "relative min-h-[178px]" : "relative min-h-[270px]"}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={preset.id}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
          transition={{ duration: 0.22, ease: CUBICLE_EASE }}
          className={compact ? "space-y-3" : "space-y-4"}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className={`font-heading font-medium text-white ${
                compact ? "text-sm" : "text-[15px]"
              }`}
            >
              {preset.trackName}
            </span>
            <span className="font-mono text-[11px] text-blue-200/80 tabular-nums shrink-0">
              {preset.levelRange}
            </span>
          </div>

          <blockquote
            className={`font-heading font-medium text-white tracking-[-0.02em] ${
              compact
                ? "text-[1.1rem] leading-[1.24]"
                : "text-[1.35rem] leading-[1.22]"
            }`}
          >
            &ldquo;{preset.sampleLine}&rdquo;
          </blockquote>

          <p className="font-mono text-[11px] text-[#9ec5ff] flex items-center gap-2">
            <Volume2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{preset.ipa}</span>
          </p>

          <p
            className={`text-blue-100/78 leading-relaxed border-t border-white/10 ${
              compact ? "text-xs pt-2" : "text-[13px] pt-3"
            }`}
          >
            <span className="font-semibold text-white">Coach tip:</span>{" "}
            {preset.coachTip}
          </p>

          {!compact && (
            <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-rose-300/90">Common slip</span>
                <span className="text-emerald-300/90">Say instead</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-[11px] leading-snug">
                <span className="text-blue-100/55 line-through decoration-rose-400/60">
                  {preset.pitfallWrong}
                </span>
                <span className="text-white font-medium">
                  {preset.pitfallRight}
                </span>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function AdaptiveDeviceMockup() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const macRef = useRef<HTMLDivElement>(null);
  const [selectedLang, setSelectedLang] = useState<LanguageId>("es");
  const [micMuted, setMicMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const activePreset = getLanguagePreset(selectedLang);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (!macRef.current) return;
          gsap.fromTo(
            macRef.current,
            { rotateX: 5, scale: 0.975, transformPerspective: 1600 },
            {
              rotateX: 0,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: wrapRef.current,
                start: "top 92%",
                end: "center 46%",
                scrub: 0.7,
              },
            }
          );
        }
      );

      return () => mm.revert();
    },
    { scope: wrapRef }
  );

  return (
    <div ref={wrapRef} data-hero-showcase className="mt-12 sm:mt-16 w-full">
      {/* =================================================================
          1. DESKTOP: Space Black MacBook Pro (≥ 1024px)
          ================================================================= */}
      <div className="hidden lg:block max-w-[1120px] mx-auto px-4">
        <div
          ref={macRef}
          className="origin-bottom will-change-transform"
        >
          {/* Display Lid */}
          <div className="mx-5 rounded-t-[24px] rounded-b-[8px] p-[2px] bg-gradient-to-b from-[#667085] via-[#2c3344] to-[#151923] shadow-[0_32px_84px_-24px_rgba(8,14,32,0.46)]">
            <div className="relative bg-[#06080d] rounded-t-[22px] rounded-b-[6px] pt-[11px] px-[11px] pb-[13px]">
              {/* Centered MacBook Pro Camera Notch */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[132px] h-[18px] rounded-b-[10px] bg-[#06080d] z-30 flex items-center justify-center gap-2"
              >
                <span className="w-[7px] h-[7px] rounded-full bg-[#151c2c] ring-1 ring-[#2a3347] flex items-center justify-center">
                  <span className="w-[2.5px] h-[2.5px] rounded-full bg-[#3b6998]/80" />
                </span>
                <span className="w-[4px] h-[4px] rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
              </div>

              {/* Cubicle Desktop App Screen */}
              <div className="rounded-[11px] overflow-hidden bg-[#060d20] border border-white/[0.08]">
                {/* macOS Window Title / URL Bar */}
                <div className="h-9 bg-[#0a132c] border-b border-white/[0.08] px-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.06] border border-white/[0.07] font-mono text-[10px] text-blue-100/70">
                    <Lock className="w-2.5 h-2.5 text-emerald-400" />
                    <span>{activePreset.roomCode}</span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-300 tabular-nums">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>LIVE · 24:18</span>
                  </div>
                </div>

                {/* App Body: Mini Sidebar + Coach Video + Live Notes Console */}
                <div className="flex min-h-[452px]">
                  {/* Mini Cubicle Midnight Sidebar */}
                  <div
                    aria-hidden="true"
                    className="w-[54px] shrink-0 cubicle-sidebar-midnight py-3.5 flex flex-col items-center justify-between"
                  >
                    <Image
                      src="/images/cubicle-logo.png"
                      alt=""
                      width={26}
                      height={26}
                      unoptimized
                      className="w-[26px] h-[26px] object-contain"
                    />

                    <div className="flex flex-col items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl cubicle-surface-cobalt flex items-center justify-center">
                        <Video className="w-4 h-4" />
                      </span>
                      <span className="w-9 h-9 rounded-xl text-white/45 flex items-center justify-center">
                        <Calendar className="w-4 h-4" />
                      </span>
                      <span className="w-9 h-9 rounded-xl text-white/45 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </span>
                    </div>

                    <span className="w-9 h-9 rounded-xl text-white/40 flex items-center justify-center">
                      <Settings className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Center Live Coach Video Stage */}
                  <div className="flex-1 relative bg-[#0c1428] overflow-hidden min-w-0">
                    <Image
                      src="/images/home/coach-webcam.jpg"
                      alt="Cubicle coach Adaora during a live 1-on-1 webcam lesson"
                      fill
                      priority
                      sizes="(max-width: 1280px) 52vw, 660px"
                      className="object-cover object-[50%_26%]"
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#050c20]/65 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050c20]/90 via-[#050c20]/45 to-transparent"
                    />

                    {/* Top Video HUD Chips */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#060f26]/65 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white">
                        <span className="flex items-end gap-[2px] h-2.5" aria-hidden="true">
                          <span className="w-[2px] h-1.5 rounded-full bg-emerald-400 fizens-wave-idle" />
                          <span className="w-[2px] h-2.5 rounded-full bg-emerald-400 fizens-wave-idle [animation-delay:140ms]" />
                          <span className="w-[2px] h-1 rounded-full bg-emerald-400 fizens-wave-idle [animation-delay:280ms]" />
                        </span>
                        <span>Coach Adaora</span>
                      </span>
                      <span className="px-3 py-1.5 rounded-full bg-[#060f26]/65 backdrop-blur-md border border-white/15 font-mono text-[10px] text-blue-100 tabular-nums">
                        70%+ talk time
                      </span>
                    </div>

                    {/* Student Self-View PiP Pill */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-[70px] right-4 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#060f26]/78 backdrop-blur-md border border-white/15 text-[10px] font-medium text-white/90"
                    >
                      {micMuted ? (
                        <MicOff className="w-3 h-3 text-rose-400" />
                      ) : (
                        <Mic className="w-3 h-3 text-emerald-400" />
                      )}
                      <span>You · Live</span>
                    </div>

                    {/* Optional Live Captions Pill */}
                    <AnimatePresence>
                      {showCaptions && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.18, ease: CUBICLE_EASE }}
                          className="absolute bottom-[70px] left-5 right-5 flex justify-center pointer-events-none"
                        >
                          <p className="max-w-[90%] px-4 py-2 rounded-xl bg-[#050c20]/80 backdrop-blur-md border border-white/12 text-xs text-white/95 text-center truncate">
                            {activePreset.sampleLine}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Interactive Live Call Dock */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-2.5 py-2 rounded-full bg-[#060f26]/80 backdrop-blur-xl border border-white/15 shadow-lg">
                      <button
                        type="button"
                        onClick={() => setMicMuted((prev) => !prev)}
                        aria-label={micMuted ? "Unmute microphone preview" : "Mute microphone preview"}
                        aria-pressed={micMuted}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          micMuted
                            ? "bg-rose-500/90 text-white"
                            : "bg-white/12 text-white hover:bg-white/20"
                        }`}
                      >
                        {micMuted ? (
                          <MicOff className="w-4 h-4" />
                        ) : (
                          <Mic className="w-4 h-4" />
                        )}
                      </button>

                      <span className="w-9 h-9 rounded-full bg-white/12 text-white flex items-center justify-center">
                        <Video className="w-4 h-4" />
                      </span>

                      <button
                        type="button"
                        onClick={() => setShowCaptions((prev) => !prev)}
                        aria-label={showCaptions ? "Hide live captions" : "Show live captions"}
                        aria-pressed={showCaptions}
                        className={`h-9 px-3 rounded-full font-mono text-[10px] font-semibold transition-colors cursor-pointer ${
                          showCaptions
                            ? "cubicle-surface-cobalt"
                            : "bg-white/12 text-white/80 hover:bg-white/20"
                        }`}
                      >
                        CC
                      </button>

                      <Link
                        href="/signup?redirect=/dashboard/book"
                        className="group inline-flex items-center gap-1.5 pl-4 pr-3 py-2 rounded-full cubicle-btn-glass text-[11px] font-semibold whitespace-nowrap ml-1"
                      >
                        <span>Join Trial</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Right Live Coach Notes Panel */}
                  <div className="w-[336px] xl:w-[372px] shrink-0 cubicle-surface-midnight border-l border-white/10 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                        <span className="text-[11px] font-medium text-blue-100/80">
                          Live notes
                        </span>
                        <TrackTabs
                          selectedLang={selectedLang}
                          onSelect={setSelectedLang}
                          layoutId="macbook-lang-tab"
                        />
                      </div>

                      <LiveLessonBody preset={activePreset} />
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] text-blue-200/70 truncate">
                        WhatsApp recap queued
                      </span>
                      <Link
                        href="/signup?redirect=/dashboard/book"
                        className="group inline-flex items-center gap-1 text-xs font-medium text-white hover:text-[#9ec5ff] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Start {activePreset.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recessed Hinge Shadow Strip */}
          <div
            aria-hidden="true"
            className="mx-7 h-[6px] bg-gradient-to-b from-[#07090f] to-[#232937]"
          />

          {/* Sculpted Space Black Aluminum Unibody Base */}
          <div
            aria-hidden="true"
            className="relative w-full h-[16px] rounded-t-[3px] rounded-b-[14px] bg-gradient-to-r from-[#2c3342] via-[#5a6378] to-[#2a3140] shadow-[0_24px_48px_-14px_rgba(8,14,32,0.45),inset_0_1px_0_rgba(255,255,255,0.34),inset_0_-2px_0_rgba(0,0,0,0.4)]"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[112px] h-[5px] rounded-b-full bg-gradient-to-b from-[#11151e] to-[#232836] shadow-inner" />
          </div>

          {/* Soft Studio Surface Ground Shadow */}
          <div
            aria-hidden="true"
            className="mx-10 h-5 rounded-full bg-[#0b1224]/20 blur-xl -mt-1.5"
          />
        </div>
      </div>

      {/* =================================================================
          2. TABLET: Space Black iPad Pro Landscape (640px – 1023px)
          ================================================================= */}
      <div className="hidden sm:block lg:hidden max-w-[760px] mx-auto px-2">
        <div className="rounded-[30px] p-[2.5px] bg-gradient-to-br from-[#667085] via-[#282f3e] to-[#131722] shadow-[0_28px_68px_-20px_rgba(8,14,32,0.42)]">
          <div className="relative bg-[#06080d] rounded-[28px] p-[13px]">
            {/* Top-center Landscape Camera Lens + Active LED */}
            <div
              aria-hidden="true"
              className="absolute top-[5px] left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20"
            >
              <span className="w-[5px] h-[5px] rounded-full bg-[#1a2234] ring-1 ring-[#303a52]" />
              <span className="w-[3.5px] h-[3.5px] rounded-full bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.9)]" />
            </div>

            <div className="rounded-[17px] overflow-hidden bg-[#060d20] border border-white/[0.08]">
              {/* iPadOS Status Bar */}
              <div className="h-8 bg-[#0a132c] border-b border-white/[0.08] px-4 flex items-center justify-between text-[10px] font-mono text-blue-100/80">
                <span>9:41</span>
                <span className="text-white font-semibold">Cubicle Live</span>
                <div className="flex items-center gap-1.5">
                  <Wifi className="w-3 h-3" />
                  <span className="w-4 h-2 rounded-[2px] border border-white/50 p-[1px] inline-flex">
                    <span className="w-full h-full rounded-[1px] bg-emerald-400" />
                  </span>
                </div>
              </div>

              {/* Split-View iPadOS Body */}
              <div className="grid grid-cols-12 min-h-[330px]">
                <div className="col-span-6 relative bg-[#0c1428] overflow-hidden">
                  <Image
                    src="/images/home/coach-webcam.jpg"
                    alt="Cubicle coach Adaora during a live 1-on-1 webcam lesson"
                    fill
                    priority
                    sizes="46vw"
                    className="object-cover object-[50%_26%]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050c20]/90 to-transparent"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#060f26]/75 backdrop-blur-md text-[10px] text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>Adaora</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMicMuted((prev) => !prev)}
                      aria-label={micMuted ? "Unmute microphone preview" : "Mute microphone preview"}
                      className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                        micMuted ? "bg-rose-500 text-white" : "bg-white/20 text-white"
                      }`}
                    >
                      {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="col-span-6 cubicle-surface-midnight p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-blue-100/75">Live notes</span>
                      <TrackTabs
                        selectedLang={selectedLang}
                        onSelect={setSelectedLang}
                        layoutId="ipad-lang-tab"
                        compact
                      />
                    </div>
                    <LiveLessonBody preset={activePreset} compact />
                  </div>

                  <Link
                    href="/signup?redirect=/dashboard/book"
                    className="cubicle-btn-primary w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-full text-xs font-medium"
                  >
                    <span>Start {activePreset.label} Trial</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* iPadOS Home Indicator */}
              <div aria-hidden="true" className="py-2 bg-[#060d20] flex justify-center">
                <span className="w-28 h-1 rounded-full bg-white/30" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================
          3. MOBILE: iPhone 17 Pro (< 640px)
          ================================================================= */}
      <div className="block sm:hidden max-w-[344px] mx-auto px-2 relative">
        {/* Titanium Hardware Side Buttons (nested safely inside px-2 so 0 overflow) */}
        <span
          aria-hidden="true"
          className="absolute left-[5px] top-[98px] w-[3px] h-6 rounded-l-sm bg-[#464e62]"
        />
        <span
          aria-hidden="true"
          className="absolute left-[5px] top-[136px] w-[3px] h-11 rounded-l-sm bg-[#464e62]"
        />
        <span
          aria-hidden="true"
          className="absolute left-[5px] top-[190px] w-[3px] h-11 rounded-l-sm bg-[#464e62]"
        />
        <span
          aria-hidden="true"
          className="absolute right-[5px] top-[148px] w-[3px] h-14 rounded-r-sm bg-[#464e62]"
        />

        {/* Titanium Outer Rail */}
        <div className="rounded-[48px] p-[3px] bg-gradient-to-b from-[#7a8296] via-[#343b4c] to-[#1a1f2d] shadow-[0_28px_68px_-18px_rgba(8,14,32,0.44)]">
          {/* Ultra-Thin Black Glass Bezel */}
          <div className="bg-[#05070c] rounded-[45px] p-[9px]">
            {/* OLED Inner Display */}
            <div className="rounded-[37px] overflow-hidden bg-[#060d22] flex flex-col">
              {/* iOS Status Bar + Dynamic Island */}
              <div className="relative h-11 px-6 flex items-center justify-between text-[11px] font-semibold text-white">
                <span className="tabular-nums">9:41</span>

                {/* Authentic Dynamic Island Pill */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-2.5 -translate-x-1/2 w-[90px] h-[24px] rounded-full bg-black border border-white/[0.08] flex items-center justify-between px-2.5 shadow-inner"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#151c2c] ring-1 ring-[#2a3347]" />
                </div>

                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <Wifi className="w-3 h-3" />
                  <span className="w-4 h-2.5 rounded-[3px] border border-white/60 p-[1px] inline-flex">
                    <span className="w-full h-full rounded-[1px] bg-emerald-400" />
                  </span>
                </div>
              </div>

              {/* Live Coach Video Frame */}
              <div className="relative aspect-[16/11] mx-3 mt-1 rounded-[20px] overflow-hidden bg-[#0c1428]">
                <Image
                  src="/images/home/coach-webcam.jpg"
                  alt="Cubicle coach Adaora during a live 1-on-1 webcam lesson"
                  fill
                  priority
                  sizes="320px"
                  className="object-cover object-[50%_26%]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050c20]/90 to-transparent"
                />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#060f26]/75 backdrop-blur-md text-[10px] font-medium text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Coach Adaora</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setMicMuted((prev) => !prev)}
                    aria-label={micMuted ? "Unmute microphone preview" : "Mute microphone preview"}
                    className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                      micMuted ? "bg-rose-500 text-white" : "bg-white/20 text-white"
                    }`}
                  >
                    {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Track Switcher + Live Lesson Notes */}
              <div className="p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-medium text-blue-100/75">
                    Live notes
                  </span>
                  <TrackTabs
                    selectedLang={selectedLang}
                    onSelect={setSelectedLang}
                    layoutId="iphone-lang-tab"
                    compact
                  />
                </div>

                <LiveLessonBody preset={activePreset} compact />

                <Link
                  href="/signup?redirect=/dashboard/book"
                  className="cubicle-btn-primary w-full inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-full text-xs font-semibold"
                >
                  <span>Start {activePreset.label} Trial</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* iOS Home Indicator */}
              <div aria-hidden="true" className="pb-2.5 pt-1 flex justify-center">
                <span className="w-28 h-1 rounded-full bg-white/35" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
