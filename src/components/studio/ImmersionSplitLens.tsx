"use client";

import React, { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { motion } from "motion/react";
import { MoveHorizontal, Mic, VolumeX } from "lucide-react";
import { computeImmersionComparison } from "@/lib/marketing-data";

interface ImmersionSplitLensProps {
  studioImage: StaticImageData;
}

const PRESETS = [
  { label: "Passive App", value: 12 },
  { label: "Split View", value: 50 },
  { label: "Live Room", value: 84 },
];

export function ImmersionSplitLens({ studioImage }: ImmersionSplitLensProps) {
  const [liveShare, setLiveShare] = useState(56);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const metrics = computeImmersionComparison(liveShare);

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Right side represents Live Room; dragging divider left exposes MORE Live Room
    const dividerPct = ((clientX - rect.left) / rect.width) * 100;
    const nextLiveShare = Math.max(8, Math.min(92, Math.round(100 - dividerPct)));
    setLiveShare(nextLiveShare);
  };

  const dividerLeftPercent = 100 - metrics.clampedPercent;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Interactive Split-Aperture Viewport */}
      <div
        ref={frameRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative w-full min-h-[380px] lg:min-h-[450px] rounded-[32px] overflow-hidden bg-[#060f26] select-none touch-none shadow-[0_28px_72px_rgba(6,15,38,0.18)] cursor-ew-resize"
      >
        {/* Base Layer (Right / Revealed): Live 1-on-1 Cubicle Room */}
        <div className="absolute inset-0">
          <Image
            src={studioImage}
            alt="Cubicle live 1-on-1 language studio room"
            fill
            priority
            referrerPolicy="no-referrer"
            sizes="(max-width: 1024px) 100vw, 46vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060f26]/92 via-[#060f26]/28 to-[#060f26]/45" />

          {/* Live Room Acoustic HUD Overlay (Right-Anchored) */}
          <div className="absolute top-5 right-5 flex items-center gap-2 text-xs font-medium text-white/95 bg-[#060f26]/70 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/15">
            <Mic size={13} className="text-[#7aa8ff]" />
            <span>Live 1-on-1 Room</span>
          </div>

          <div className="absolute right-0 bottom-0 p-6 sm:p-7 flex flex-col items-end text-right gap-3 text-white max-w-[310px]">
            <div className="flex items-end gap-1 h-8" aria-hidden="true">
              {[34, 68, 92, 56, 84, 96, 62, 78, 48, 86, 70, 40].map(
                (bar, idx) => (
                  <motion.span
                    key={idx}
                    animate={{
                      height: `${Math.max(20, Math.round(bar * (0.5 + metrics.clampedPercent / 180)))}%`,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 220,
                      damping: 22,
                    }}
                    className="w-1.5 rounded-full bg-gradient-to-t from-[#0040c1] to-[#8cb4ff]"
                  />
                )
              )}
            </div>
            <div>
              <p className="text-[11px] font-mono text-blue-200/85">
                Live Pronunciation Feedback
              </p>
              <p className="font-heading text-base sm:text-lg font-medium leading-snug mt-0.5">
                “¿Nos pone dos cafés con leche?”
              </p>
            </div>
          </div>
        </div>

        {/* Clipped Foreground Layer (Left): Passive Tap-to-Match App */}
        <div
          aria-hidden="true"
          style={{
            clipPath: `inset(0 ${metrics.clampedPercent}% 0 0)`,
          }}
          className="absolute inset-0 bg-[#f4f6fa] text-[#52525b] flex flex-col justify-between p-5 sm:p-6"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-[#71717a] bg-white/95 px-3 py-2 rounded-full w-fit border border-[#e4e8f0]">
            <VolumeX size={13} />
            <span>Streak App</span>
          </div>

          <div className="my-auto space-y-2.5 max-w-[196px]">
            <p className="text-[10px] font-mono uppercase tracking-[0.06em] text-[#94a3b8]">
              Tap to match
            </p>
            <div className="rounded-2xl bg-white border border-[#e2e8f0] p-3.5 space-y-2">
              <p className="text-[11px] font-medium text-[#64748b]">
                Word for “coffee”:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <span className="px-2 py-1.5 rounded-lg bg-[#f1f5f9] text-[11px] text-[#64748b] text-center">
                  el café
                </span>
                <span className="px-2 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-[11px] text-[#94a3b8] text-center">
                  la mesa
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[#94a3b8] leading-snug">
              0 live spoken replies
            </p>
          </div>

          <div className="text-[11px] text-[#94a3b8] font-mono max-w-[190px]">
            Silent tapping only
          </div>
        </div>

        {/* Architectural Divider Line & Tactile Handle */}
        <div
          style={{ left: `${dividerLeftPercent}%` }}
          className="pointer-events-none absolute inset-y-0 -translate-x-1/2 flex flex-col items-center justify-center z-20"
        >
          <div className="w-[2px] flex-1 bg-white/85 shadow-[0_0_16px_rgba(0,64,193,0.45)]" />
          <div className="w-11 h-11 rounded-full bg-white text-[#0040c1] shadow-[0_10px_28px_rgba(6,15,38,0.34)] flex items-center justify-center border-2 border-[#0040c1]/15 shrink-0">
            <MoveHorizontal size={18} strokeWidth={2.2} />
          </div>
          <div className="w-[2px] flex-1 bg-white/85 shadow-[0_0_16px_rgba(0,64,193,0.45)]" />
        </div>
      </div>

      {/* Tactile Calibration Bar & Live Readout */}
      <div className="rounded-[24px] bg-[#f3f7ff] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <div>
            <p className="text-[11px] text-[#71717a]">Active Speaking Ratio</p>
            <p
              data-testid="immersion-spoken-ratio"
              className="font-heading text-2xl font-semibold text-[#0040c1] tabular-nums leading-tight"
            >
              {metrics.spokenRatioPercent}%
            </p>
          </div>
          <div className="h-8 w-px bg-[#dbe6fb]" aria-hidden="true" />
          <div>
            <p className="text-[11px] text-[#71717a]">Spoken Words / Month</p>
            <p className="font-heading text-2xl font-semibold text-[#171717] tabular-nums leading-tight">
              {metrics.monthlyWordsSpoken.toLocaleString("en-US")}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <div
            role="group"
            aria-label="Immersion comparison presets"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white shadow-[0_4px_14px_rgba(0,64,193,0.06)]"
          >
            {PRESETS.map((preset) => {
              const active = Math.abs(metrics.clampedPercent - preset.value) <= 14;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setLiveShare(preset.value)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[#0040c1] text-white"
                      : "text-[#52525b] hover:text-[#171717]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <label className="sr-only" htmlFor="immersion-split-range">
            Adjust live room immersion ratio
          </label>
          <input
            id="immersion-split-range"
            type="range"
            min={8}
            max={92}
            value={metrics.clampedPercent}
            onChange={(e) => setLiveShare(Number(e.target.value))}
            className="sr-only"
          />
        </div>
      </div>
    </div>
  );
}
