"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import type { SpeakingDataPoint, TimeRange } from "@/lib/dashboard-analytics";

interface SpeakingVelocityGraphProps {
  series7d: SpeakingDataPoint[];
  series30d: SpeakingDataPoint[];
}

export function SpeakingVelocityGraph({
  series7d,
  series30d,
}: SpeakingVelocityGraphProps) {
  const [range, setRange] = useState<TimeRange>("7d");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const data = range === "7d" ? series7d : series30d;

  const { maxHours, totalHours, totalSessions, peakPoint } = useMemo(() => {
    const sumHours = Number(
      data.reduce((acc, pt) => acc + pt.hours, 0).toFixed(1)
    );
    const sumSessions = data.reduce((acc, pt) => acc + pt.sessions, 0);
    const highest = Math.max(
      ...data.map((pt) => Math.max(pt.hours, pt.targetHours)),
      2
    );
    const peak = data.reduce(
      (best, pt) => (pt.hours > best.hours ? pt : best),
      data[0] || {
        key: "none",
        label: "—",
        fullDate: "—",
        hours: 0,
        sessions: 0,
        targetHours: 1.5,
      }
    );

    return {
      maxHours: Math.ceil(highest * 1.2 * 2) / 2,
      totalHours: sumHours,
      totalSessions: sumSessions,
      peakPoint: peak,
    };
  }, [data]);

  const hasActivity = totalHours > 0;
  const inspected =
    activeIndex !== null && data[activeIndex] ? data[activeIndex] : null;

  // SVG coordinate system
  const svgWidth = 640;
  const svgHeight = 264;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 24;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const stepX = data.length > 0 ? plotW / data.length : plotW;
  const barWidth = Math.min(48, stepX * 0.48);

  const yForValue = (val: number) =>
    padTop + plotH - (Math.min(val, maxHours) / maxHours) * plotH;

  const targetValue = data[0]?.targetHours ?? 1.5;
  const targetY = yForValue(targetValue);

  // Smooth spline path connecting bar tops
  const splinePoints = data.map((pt, i) => ({
    x: padLeft + stepX * i + stepX / 2,
    y: yForValue(pt.hours),
  }));

  const splinePath = useMemo(() => {
    if (splinePoints.length < 2) return "";
    return splinePoints.reduce((path, pt, idx, arr) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${path} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, "");
  }, [splinePoints]);

  const yTicks = [0, maxHours / 2, maxHours];

  return (
    <section className="h-full flex-1 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-7 flex flex-col justify-between">
      {/* Header & Range Switch */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0040c1]">
            Speaking Hours · {range === "7d" ? "Last 7 Days" : "30-Day Rolling"}
          </p>
          <div className="mt-2 flex items-baseline gap-3 flex-wrap">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26] tabular-nums">
              {inspected ? `${inspected.hours.toFixed(1)} hrs` : `${totalHours.toFixed(1)} hrs`}
            </h2>
            <span className="text-xs font-medium text-[#52607a] tabular-nums">
              {inspected
                ? `${inspected.fullDate} · ${inspected.sessions} ${inspected.sessions === 1 ? "session" : "sessions"}`
                : `${totalSessions} live ${totalSessions === 1 ? "session" : "sessions"} · Peak ${peakPoint.label} (${peakPoint.hours}h)`}
            </span>
          </div>
        </div>

        {/* Spring-animated range segmented switch */}
        <div
          role="tablist"
          aria-label="Speaking hours timeframe"
          className="inline-flex items-center rounded-full border border-[#dce6f8] bg-[#f4f8ff] p-1 self-start"
        >
          {(["7d", "30d"] as TimeRange[]).map((option) => {
            const isActive = range === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setRange(option);
                  setActiveIndex(null);
                }}
                className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                  isActive ? "text-white" : "text-[#4e5d78] hover:text-[#060f26]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="student-velocity-range"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#060f26]"
                  />
                )}
                <span className="relative z-10 uppercase tracking-wider font-mono text-[11px]">
                  {option === "7d" ? "7D" : "30D"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chart Body */}
      {hasActivity ? (
        <div className="mt-6">
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-[264px] select-none overflow-visible"
              role="img"
              aria-label={`Speaking velocity bar and curve chart for ${range === "7d" ? "last 7 days" : "last 30 days"}`}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <defs>
                <linearGradient id="cubicleBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0040c1" />
                  <stop offset="100%" stopColor="#4f8bff" stopOpacity="0.88" />
                </linearGradient>
                <linearGradient id="cubicleBarMuted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#bfd6ff" />
                  <stop offset="100%" stopColor="#e5eeff" />
                </linearGradient>
              </defs>

              {/* Horizontal Hairline Grid & Y Ticks */}
              {yTicks.map((tick) => {
                const y = yForValue(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke="#eaf0fb"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#7c8ba6] text-[10px] font-mono"
                    >
                      {tick.toFixed(1)}h
                    </text>
                  </g>
                );
              })}

              {/* Weekly Goal Benchmark Line */}
              <line
                x1={padLeft}
                y1={targetY}
                x2={svgWidth - padRight}
                y2={targetY}
                stroke="#0040c1"
                strokeOpacity="0.35"
                strokeWidth="1.25"
                strokeDasharray="4 4"
              />
              <text
                x={svgWidth - padRight}
                y={targetY - 6}
                textAnchor="end"
                className="fill-[#0040c1] text-[10px] font-mono font-semibold"
              >
                Goal {targetValue}h
              </text>

              {/* Active vertical hairline scrubber */}
              {activeIndex !== null && splinePoints[activeIndex] && (
                <line
                  x1={splinePoints[activeIndex].x}
                  y1={padTop}
                  x2={splinePoints[activeIndex].x}
                  y2={padTop + plotH}
                  stroke="#0040c1"
                  strokeOpacity="0.22"
                  strokeWidth="1.5"
                />
              )}

              {/* Sculptural Cobalt Pillars */}
              {data.map((pt, idx) => {
                const centerX = padLeft + stepX * idx + stepX / 2;
                const barX = centerX - barWidth / 2;
                const topY = yForValue(pt.hours);
                const barH = Math.max(pt.hours > 0 ? 10 : 4, padTop + plotH - topY);
                const isSelected = activeIndex === idx;
                const isDimmed = activeIndex !== null && !isSelected;

                return (
                  <g key={`${range}-${pt.key}`}>
                    <motion.rect
                      x={barX}
                      width={barWidth}
                      rx={10}
                      initial={{ y: padTop + plotH, height: 0 }}
                      animate={{
                        y: pt.hours > 0 ? topY : padTop + plotH - 4,
                        height: barH,
                        opacity: isDimmed ? 0.42 : 1,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 280,
                        damping: 26,
                        delay: idx * 0.035,
                      }}
                      fill={
                        pt.hours > 0
                          ? isSelected
                            ? "#060f26"
                            : "url(#cubicleBarGrad)"
                          : "url(#cubicleBarMuted)"
                      }
                    />

                    {/* X-axis label */}
                    <text
                      x={centerX}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      className={`text-[10.5px] font-mono transition-colors ${
                        isSelected
                          ? "fill-[#060f26] font-bold"
                          : "fill-[#64748b]"
                      }`}
                    >
                      {pt.label}
                    </text>

                    {/* Invisible full-column interactive trigger */}
                    <rect
                      x={padLeft + stepX * idx}
                      y={padTop}
                      width={stepX}
                      height={plotH + padBottom}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() =>
                        setActiveIndex((prev) => (prev === idx ? null : idx))
                      }
                    />
                  </g>
                );
              })}

              {/* Velocity Trend Spline */}
              {splinePath && (
                <motion.path
                  key={`spline-${range}`}
                  d={splinePath}
                  fill="none"
                  stroke="#060f26"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.85 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  pointerEvents="none"
                />
              )}

              {/* Spline Vertex Nodes */}
              {splinePoints.map((pt, idx) => {
                const isSelected = activeIndex === idx;
                const value = data[idx]?.hours ?? 0;
                return (
                  <circle
                    key={`node-${range}-${idx}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 5.5 : value > 0 ? 3.5 : 2.5}
                    fill={isSelected ? "#2970ff" : "#ffffff"}
                    stroke="#060f26"
                    strokeWidth={isSelected ? 2.5 : 1.75}
                    pointerEvents="none"
                  />
                );
              })}
            </svg>
          </div>

          {/* Interactive Scrub Strip (Keyboard-accessible buttons for each bucket) */}
          <div className="mt-3 pt-3.5 border-t border-[#ebf1fc] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {data.map((pt, idx) => {
                const selected = activeIndex === idx;
                return (
                  <button
                    key={`pill-${pt.key}`}
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev === idx ? null : idx))
                    }
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#060f26] text-white"
                        : "text-[#52607a] hover:bg-[#eff4ff] hover:text-[#0040c1]"
                    }`}
                  >
                    {pt.label}: {pt.hours}h
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] text-[#7c8ba6]">
              Click any window to lock readout
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[#d2dff7] bg-[#f7faff] p-8 text-center flex flex-col items-center justify-center min-h-[228px]">
          <div className="w-11 h-11 rounded-2xl bg-[#e8f0ff] text-[#0040c1] flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-heading text-base font-bold text-[#060f26]">
            No speaking hours logged in this window
          </h3>
          <p className="text-xs text-[#52607a] max-w-md mt-1 leading-relaxed">
            Your speaking hours chart updates automatically as you complete live lessons.
          </p>
          <Link
            href="/dashboard/book"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#060f26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Schedule Next Session</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
