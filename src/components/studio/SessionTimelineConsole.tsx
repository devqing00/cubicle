"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Mic, Sparkles } from "lucide-react";
import {
  SESSION_ANATOMY_STAGES,
  getSessionStageAtMinute,
} from "@/lib/marketing-data";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

export function SessionTimelineConsole() {
  const [minute, setMinute] = useState(22);
  const stage = getSessionStageAtMinute(minute);
  const coachTalkPercent = 100 - stage.studentTalkPercent;

  const advancePhase = () => {
    const currentIdx = SESSION_ANATOMY_STAGES.findIndex(
      (s) => s.id === stage.id
    );
    const next =
      SESSION_ANATOMY_STAGES[(currentIdx + 1) % SESSION_ANATOMY_STAGES.length];
    setMinute(Math.min(60, next.startMinute + 2));
  };

  return (
    <CubicleSpatialSurface
      tone="midnight"
      enableTilt
      apertureRadius={300}
      className="rounded-[34px] bg-[#060f26] text-white p-7 sm:p-9 shadow-[0_32px_84px_rgba(6,15,38,0.28)]"
    >
      <div className="space-y-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-[#7aa8ff]">
              Inside a 60-Minute Lesson
            </p>
            <p className="text-xs text-blue-100/70 mt-0.5">
              Scrub the dial or tap a phase to inspect a live session
            </p>
          </div>
          <div
            data-testid="session-minute-readout"
            className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight"
          >
            {String(minute).padStart(2, "0")}:00
            <span className="text-xs font-normal text-blue-200/60 ml-1">
              / 60m
            </span>
          </div>
        </div>

        {/* Precision Phase Index Buttons */}
        <div
          role="tablist"
          aria-label="Session timeline phases"
          className="grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-white/[0.06]"
        >
          {SESSION_ANATOMY_STAGES.map((item) => {
            const active = item.id === stage.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMinute(Math.min(60, item.startMinute + 2))}
                className={`relative py-2.5 px-2 rounded-xl text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active ? "text-[#060f26]" : "text-blue-100/80 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="session-phase-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white"
                  />
                )}
                <span className="relative z-10">{item.index}</span>
              </button>
            );
          })}
        </div>

        {/* Tactile Minute Scrubber Track */}
        <div className="space-y-2">
          <div className="relative h-9 flex items-center">
            {/* Precision Ruler Ticks */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 flex items-end justify-between px-1 pointer-events-none"
            >
              {Array.from({ length: 25 }).map((_, i) => {
                const isMajor = i % 6 === 0;
                const tickMinute = Math.round((i / 24) * 60);
                const passed = tickMinute <= minute;
                return (
                  <span
                    key={i}
                    className={`w-[2px] rounded-full transition-colors ${
                      isMajor ? "h-4" : "h-2"
                    } ${passed ? "bg-[#5b93ff]" : "bg-white/20"}`}
                  />
                );
              })}
            </div>

            <label htmlFor="session-minute-scrubber" className="sr-only">
              Scrub through the 60-minute live session
            </label>
            <input
              id="session-minute-scrubber"
              type="range"
              min={0}
              max={60}
              value={minute}
              onChange={(e) => setMinute(Number(e.target.value))}
              className="relative z-10 w-full h-9 opacity-0 cursor-ew-resize"
            />

            {/* Illuminated Playhead Indicator */}
            <motion.div
              aria-hidden="true"
              animate={{ left: `${(minute / 60) * 100}%` }}
              transition={{ type: "spring", stiffness: 460, damping: 36 }}
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-7 rounded-full bg-white shadow-[0_0_20px_rgba(91,147,255,0.85)] border-2 border-[#0040c1]"
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-blue-200/55 tabular-nums">
            <span>00m</span>
            <span>15m</span>
            <span>30m</span>
            <span>45m</span>
            <span>60m</span>
          </div>
        </div>

        {/* Acoustic Waveform + Speaker Floor Split */}
        <div className="rounded-[24px] bg-white/[0.06] border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#8cb4ff]">
              <Mic size={14} />
              <span data-testid="session-phase-label">
                Phase {stage.index} · {stage.label}
              </span>
            </div>

            {/* Dynamic 12-Bar Acoustic Profile */}
            <div className="flex items-end gap-1 h-7" aria-hidden="true">
              {stage.waveform.map((heightPct, idx) => (
                <motion.span
                  key={idx}
                  animate={{ height: `${heightPct}%` }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 22,
                    delay: idx * 0.015,
                  }}
                  className="w-1 rounded-full bg-gradient-to-t from-[#0040c1] to-[#9bc1ff]"
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              <p className="font-heading text-lg sm:text-xl font-medium text-white leading-snug">
                {stage.promptLine}
              </p>
              <p className="text-xs sm:text-sm text-blue-100/72 leading-relaxed">
                {stage.coachNote}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Speaker Floor Ratio Bar */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-white">
                You Speaking · {stage.studentTalkPercent}%
              </span>
              <span className="text-blue-200/70">
                Tutor Feedback · {coachTalkPercent}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden flex">
              <motion.div
                animate={{ width: `${stage.studentTalkPercent}%` }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                className="h-full bg-gradient-to-r from-[#0040c1] to-[#639bff] rounded-full"
              />
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-4 text-xs text-blue-100/75">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={13} className="text-[#7aa8ff]" />
            Private Google Meet · Runs in your browser
          </span>
          <button
            type="button"
            onClick={advancePhase}
            className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#8cb4ff] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Next phase</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </CubicleSpatialSurface>
  );
}
