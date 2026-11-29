"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Calendar, Wallet } from "lucide-react";
import {
  formatNairaCompact,
  formatNairaFull,
  type TimeRange,
  type TutorRevenuePoint,
} from "@/lib/dashboard-analytics";

interface TutorRevenueConsoleProps {
  series7d: TutorRevenuePoint[];
  series30d: TutorRevenuePoint[];
  avgSessionValue: number;
  pendingQueueValue: number;
}

type MetricMode = "earnings" | "hours";

export function TutorRevenueConsole({
  series7d,
  series30d,
  avgSessionValue,
  pendingQueueValue,
}: TutorRevenueConsoleProps) {
  const [range, setRange] = useState<TimeRange>("7d");
  const [mode, setMode] = useState<MetricMode>("earnings");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const data = range === "7d" ? series7d : series30d;

  const { totalEarnings, totalHours, maxVal, peakPoint } = useMemo(() => {
    const sumEarnings = data.reduce((s, p) => s + p.earnings, 0);
    const sumHours = Number(
      data.reduce((s, p) => s + p.hours, 0).toFixed(1)
    );
    const values = data.map((p) => (mode === "earnings" ? p.earnings : p.hours));
    const highest = Math.max(...values, mode === "earnings" ? 25000 : 2);
    const peak = data.reduce(
      (best, p) =>
        (mode === "earnings" ? p.earnings > best.earnings : p.hours > best.hours)
          ? p
          : best,
      data[0] || {
        key: "empty",
        label: "—",
        fullDate: "—",
        earnings: 0,
        hours: 0,
        sessions: 0,
      }
    );

    return {
      totalEarnings: sumEarnings,
      totalHours: sumHours,
      maxVal: highest * 1.18,
      peakPoint: peak,
    };
  }, [data, mode]);

  const hasData = totalEarnings > 0 || totalHours > 0;
  const inspected = activeIdx !== null && data[activeIdx] ? data[activeIdx] : null;

  // SVG Layout
  const svgW = 680;
  const svgH = 268;
  const padL = 52;
  const padR = 20;
  const padT = 24;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const coords = data.map((pt, idx) => {
    const x =
      data.length > 1
        ? padL + (idx / (data.length - 1)) * plotW
        : padL + plotW / 2;
    const rawVal = mode === "earnings" ? pt.earnings : pt.hours;
    const y = padT + plotH - (rawVal / maxVal) * plotH;
    return { x, y, pt };
  });

  const linePath = useMemo(() => {
    if (coords.length === 0) return "";
    if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
    return coords.reduce((path, pt, idx, arr) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${path} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, "");
  }, [coords]);

  const areaPath = useMemo(() => {
    if (!linePath || coords.length < 2) return "";
    const last = coords[coords.length - 1];
    const first = coords[0];
    return `${linePath} L ${last.x} ${padT + plotH} L ${first.x} ${padT + plotH} Z`;
  }, [linePath, coords, padT, plotH]);

  const yTicks = [0, maxVal * 0.5, maxVal];
  const colHitWidth = data.length > 0 ? plotW / data.length : plotW;

  return (
    <section className="h-full flex-1 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-7 flex flex-col justify-between">
      {/* Top Control Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0040c1]">
            {mode === "earnings" ? "Earnings" : "Teaching Hours"} ·{" "}
            {range === "7d" ? "Last 7 Days" : "30-Day Rolling"}
          </p>
          <div className="mt-2 flex items-baseline gap-3 flex-wrap">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26] tabular-nums">
              {inspected
                ? mode === "earnings"
                  ? formatNairaFull(inspected.earnings)
                  : `${inspected.hours.toFixed(1)} hrs`
                : mode === "earnings"
                  ? formatNairaFull(totalEarnings)
                  : `${totalHours.toFixed(1)} hrs`}
            </h2>
            <span className="text-xs font-medium text-[#52607a] tabular-nums">
              {inspected
                ? `${inspected.fullDate} · ${inspected.sessions} ${inspected.sessions === 1 ? "session" : "sessions"}`
                : `Peak window: ${peakPoint.label} (${
                    mode === "earnings"
                      ? formatNairaCompact(peakPoint.earnings)
                      : `${peakPoint.hours}h`
                  })`}
            </span>
          </div>
        </div>

        {/* Dual Segmented Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div
            role="tablist"
            aria-label="Tutor chart metric"
            className="inline-flex items-center rounded-full border border-[#dce6f8] bg-[#f4f8ff] p-1"
          >
            {(
              [
                { id: "earnings", label: "Revenue (₦)" },
                { id: "hours", label: "Hours Taught" },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(opt.id)}
                  className={`relative px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[#4e5d78] hover:text-[#060f26]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tutor-metric-mode"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#0040c1]"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tablist"
            aria-label="Tutor chart timeframe"
            className="inline-flex items-center rounded-full border border-[#dce6f8] bg-[#f4f8ff] p-1"
          >
            {(["7d", "30d"] as TimeRange[]).map((opt) => {
              const active = range === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setRange(opt);
                    setActiveIdx(null);
                  }}
                  className={`relative px-3 py-1.5 font-mono text-[11px] font-semibold uppercase rounded-full transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[#4e5d78] hover:text-[#060f26]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tutor-range-mode"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#060f26]"
                    />
                  )}
                  <span className="relative z-10">{opt === "7d" ? "7D" : "30D"}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Curve Visualization */}
      {hasData ? (
        <div className="mt-6">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-[268px] select-none overflow-visible"
            role="img"
            aria-label={`Tutor ${mode} area chart over ${range}`}
            onMouseLeave={() => setActiveIdx(null)}
          >
            <defs>
              <linearGradient id="tutorAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0040c1" stopOpacity="0.28" />
                <stop offset="70%" stopColor="#2970ff" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#2970ff" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines & Y Labels */}
            {yTicks.map((val, idx) => {
              const y = padT + plotH - (val / maxVal) * plotH;
              return (
                <g key={idx}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    stroke="#eaf0fb"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#7c8ba6] text-[10px] font-mono"
                  >
                    {mode === "earnings"
                      ? formatNairaCompact(Math.round(val))
                      : `${val.toFixed(1)}h`}
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            {areaPath && (
              <motion.path
                key={`area-${mode}-${range}`}
                d={areaPath}
                fill="url(#tutorAreaGrad)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45 }}
              />
            )}

            {/* Bold Primary Curve */}
            {linePath && (
              <motion.path
                key={`line-${mode}-${range}`}
                d={linePath}
                fill="none"
                stroke="#0040c1"
                strokeWidth="2.75"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            )}

            {/* Vertical Scrubber Line on Hover/Lock */}
            {activeIdx !== null && coords[activeIdx] && (
              <line
                x1={coords[activeIdx].x}
                y1={padT}
                x2={coords[activeIdx].x}
                y2={padT + plotH}
                stroke="#060f26"
                strokeOpacity="0.24"
                strokeDasharray="3 3"
                strokeWidth="1.25"
              />
            )}

            {/* Nodes, X Labels & Full-Height Hit Columns */}
            {coords.map(({ x, y, pt }, idx) => {
              const isSelected = activeIdx === idx;
              const hitX =
                idx === 0
                  ? padL
                  : x - colHitWidth / 2;
              return (
                <g key={`pt-${range}-${pt.key}`}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 6 : 3.75}
                    fill={isSelected ? "#060f26" : "#ffffff"}
                    stroke={isSelected ? "#2970ff" : "#0040c1"}
                    strokeWidth={isSelected ? 3 : 2}
                  />

                  <text
                    x={x}
                    y={svgH - 10}
                    textAnchor="middle"
                    className={`text-[10.5px] font-mono ${
                      isSelected ? "fill-[#060f26] font-bold" : "fill-[#64748b]"
                    }`}
                  >
                    {pt.label}
                  </text>

                  <rect
                    x={Math.max(padL, hitX)}
                    y={padT}
                    width={colHitWidth}
                    height={plotH + padB}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() =>
                      setActiveIdx((prev) => (prev === idx ? null : idx))
                    }
                  />
                </g>
              );
            })}
          </svg>

          {/* Bottom Summary Strip (Grounded Real Telemetry) */}
          <div className="mt-4 pt-4 border-t border-[#ebf1fc] grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                Avg Revenue / Session
              </p>
              <p className="mt-1 font-heading text-base font-bold text-[#060f26] tabular-nums">
                {formatNairaFull(avgSessionValue)}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                Peak Window Output
              </p>
              <p className="mt-1 font-heading text-base font-bold text-[#060f26] tabular-nums">
                {peakPoint.label} ·{" "}
                {mode === "earnings"
                  ? formatNairaFull(peakPoint.earnings)
                  : `${peakPoint.hours} hrs`}
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                Pending Approval Value
              </p>
              <p className="mt-1 font-heading text-base font-bold text-[#0040c1] tabular-nums">
                {formatNairaFull(pendingQueueValue)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[#d2dff7] bg-[#f7faff] p-8 text-center flex flex-col items-center justify-center min-h-[236px]">
          <div className="w-11 h-11 rounded-2xl bg-[#e8f0ff] text-[#0040c1] flex items-center justify-center mb-3">
            <Wallet className="w-5 h-5" />
          </div>
          <h3 className="font-heading text-base font-bold text-[#060f26]">
            No recognized earnings yet in this window
          </h3>
          <p className="text-xs text-[#52607a] max-w-md mt-1 leading-relaxed">
            Your revenue and teaching hours graph updates live as students complete sessions and bookings are confirmed.
          </p>
          <Link
            href="/dashboard/schedule"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#060f26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Open Teaching Schedule</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
