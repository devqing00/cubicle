"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Compass, Sparkles } from "lucide-react";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import type { FluencyProfile } from "@/lib/dashboard-analytics";

interface FluencySpectrumCardProps {
  profile: FluencyProfile;
}

export function FluencySpectrumCard({ profile }: FluencySpectrumCardProps) {
  const [selectedAxisId, setSelectedAxisId] = useState<string>(
    profile.axes[0]?.id || "cadence"
  );

  const selectedAxis =
    profile.axes.find((a) => a.id === selectedAxisId) || profile.axes[0];

  // Radar geometry (5 axes, centered at 120, 120)
  const cx = 120;
  const cy = 120;
  const maxR = 82;
  const rings = [0.33, 0.66, 1];

  const pointFor = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / profile.axes.length;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPoints = profile.axes.map((axis, idx) =>
    pointFor(idx, axis.score / 100)
  );
  const polygonPoints = dataPoints
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");

  const selectedIdx = profile.axes.findIndex((a) => a.id === selectedAxis.id);
  const selectedVertex = dataPoints[Math.max(0, selectedIdx)] || { x: cx, y: cy };

  return (
    <CubicleSpatialSurface
      tone="midnight"
      enableTilt
      apertureRadius={240}
      className="h-full flex-1 rounded-[26px] bg-[#060f26] border border-white/10 p-6 sm:p-7 text-white flex flex-col justify-between"
    >
      <div className="flex flex-col h-full justify-between gap-5">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7ab2ff]">
              Fluency Spectrum · CEFR {profile.currentCefr} → {profile.nextCefr}
            </p>
            <h2 className="mt-1.5 font-heading text-xl font-bold tracking-tight text-white">
              5-Axis Speaking Radar
            </h2>
          </div>
          <div className="text-right shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/55 block">
              Composite
            </span>
            <span className="font-heading text-2xl font-bold text-white tabular-nums">
              {profile.overallIndex}
              <span className="text-xs font-mono text-[#7ab2ff]">/100</span>
            </span>
          </div>
        </div>

        {/* Radar Visual + Interactive Axis Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] items-center gap-4">
          <div className="flex items-center justify-center">
            <svg
              viewBox="0 0 240 240"
              className="w-[186px] h-[186px] overflow-visible select-none"
              role="img"
              aria-label="5-axis fluency spectrum radar"
            >
              {/* Concentric Pentagon Rings */}
              {rings.map((r) => {
                const pts = profile.axes
                  .map((_, i) => {
                    const p = pointFor(i, r);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(" ");
                return (
                  <polygon
                    key={r}
                    points={pts}
                    fill="none"
                    stroke="rgba(122, 178, 255, 0.18)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Radial Spokes */}
              {profile.axes.map((axis, i) => {
                const outer = pointFor(i, 1);
                const isSelected = axis.id === selectedAxis.id;
                return (
                  <line
                    key={axis.id}
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={
                      isSelected
                        ? "rgba(122, 178, 255, 0.75)"
                        : "rgba(122, 178, 255, 0.16)"
                    }
                    strokeWidth={isSelected ? 1.6 : 1}
                  />
                );
              })}

              {/* Filled Fluency Polygon */}
              <motion.polygon
                points={polygonPoints}
                fill="rgba(41, 112, 255, 0.34)"
                stroke="#7ab2ff"
                strokeWidth="2"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ transformOrigin: `${cx}px ${cy}px` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Highlighted Vector Beam */}
              <motion.line
                x1={cx}
                y1={cy}
                animate={{ x2: selectedVertex.x, y2: selectedVertex.y }}
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                stroke="#ffffff"
                strokeWidth="2"
              />

              {/* Interactive Vertex Nodes & Perimeter Spoke Labels */}
              {dataPoints.map((pt, idx) => {
                const axis = profile.axes[idx];
                const isSelected = axis.id === selectedAxis.id;
                const labelPt = pointFor(idx, 1.24);
                const abbr = axis.shortLabel.slice(0, 3).toUpperCase();
                return (
                  <g key={axis.id}>
                    <text
                      x={labelPt.x}
                      y={labelPt.y + 3}
                      textAnchor="middle"
                      className={`font-mono text-[9px] tracking-wider transition-colors cursor-pointer ${
                        isSelected
                          ? "fill-white font-bold"
                          : "fill-white/45"
                      }`}
                      onClick={() => setSelectedAxisId(axis.id)}
                    >
                      {abbr}
                    </text>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 6 : 3.5}
                      fill={isSelected ? "#ffffff" : "#2970ff"}
                      stroke={isSelected ? "#2970ff" : "#ffffff"}
                      strokeWidth="2"
                      className="cursor-pointer"
                      onClick={() => setSelectedAxisId(axis.id)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Clickable Axis List */}
          <div className="space-y-1.5" role="radiogroup" aria-label="Fluency skill axes">
            {profile.axes.map((axis) => {
              const isSelected = axis.id === selectedAxis.id;
              return (
                <button
                  key={axis.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedAxisId(axis.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-white/12 text-white border border-[#7ab2ff]/40"
                      : "text-white/70 hover:bg-white/6 hover:text-white border border-transparent"
                  }`}
                >
                  <span className="text-xs font-semibold truncate">
                    {axis.shortLabel}
                  </span>
                  <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] tabular-nums">
                    <span className="text-[#7ab2ff]">{axis.delta}</span>
                    <span className="font-bold text-white w-7 text-right">
                      {axis.score}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Coach Micro-Drill Strip */}
        <motion.div
          key={selectedAxis.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-white/10 bg-white/[0.05] p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7ab2ff]">
              <Sparkles className="w-3 h-3" />
              Next Coach Drill · {selectedAxis.label}
            </span>
            <span className="font-mono text-[11px] font-bold text-white tabular-nums">
              {selectedAxis.score}/100
            </span>
          </div>
          <p className="mt-1.5 font-heading text-sm font-bold text-white">
            {selectedAxis.drillTitle}
          </p>
          <p className="mt-1 text-xs text-white/70 leading-relaxed">
            {selectedAxis.drillPrompt}
          </p>

          {/* CEFR Milestone Rail */}
          <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-white/50">
              <Compass className="w-3 h-3 text-[#7ab2ff]" />
              CEFR
            </span>
            <div className="flex items-center gap-1.5">
              {profile.cefrSteps.map((step, i) => {
                const isReached = i <= profile.currentStepIndex;
                const isCurrent = i === profile.currentStepIndex;
                return (
                  <span
                    key={step}
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${
                      isCurrent
                        ? "bg-[#2970ff] text-white font-bold"
                        : isReached
                          ? "text-[#9ec5ff] font-semibold"
                          : "text-white/30"
                    }`}
                  >
                    {step}
                  </span>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </CubicleSpatialSurface>
  );
}
