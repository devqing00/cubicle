"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import { formatNairaFull, type TierMixItem } from "@/lib/dashboard-analytics";

interface TierMixInstrumentProps {
  tierMix: TierMixItem[];
}

export function TierMixInstrument({ tierMix }: TierMixInstrumentProps) {
  const [selectedId, setSelectedId] = useState<string>(
    tierMix[0]?.id || "intensive"
  );

  const selected = tierMix.find((t) => t.id === selectedId) || tierMix[0];
  const totalSessions = tierMix.reduce((sum, t) => sum + t.sessions, 0);

  // Radial ring math with non-overlapping symmetric gaps
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const nonZeroTiers = tierMix.filter((t) => t.sharePercent > 0);
  const gapPx = nonZeroTiers.length > 1 ? 10 : 0;

  const segments = tierMix.reduce<
    Array<{
      item: TierMixItem;
      arcSpan: number;
      dashLength: number;
      dashOffset: number;
    }>
  >((acc, item) => {
    const prevSpan = acc.reduce((sum, s) => sum + s.arcSpan, 0);
    const arcSpan = circumference * (item.sharePercent / 100);
    const dashLength =
      item.sharePercent > 0 ? Math.max(4, arcSpan - gapPx) : 0;
    acc.push({
      item,
      arcSpan,
      dashLength,
      dashOffset: -(prevSpan + gapPx / 2),
    });
    return acc;
  }, []);

  return (
    <CubicleSpatialSurface
      tone="midnight"
      enableTilt
      apertureRadius={240}
      className="h-full flex-1 rounded-[26px] bg-[#060f26] border border-white/10 p-6 sm:p-7 text-white flex flex-col justify-between"
    >
      <div className="flex flex-col h-full justify-between gap-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7ab2ff]">
            Session Architecture
          </p>
          <h2 className="mt-1.5 font-heading text-xl font-bold tracking-tight text-white">
            Tier Revenue Mix
          </h2>
        </div>

        {/* Interactive Radial Ring */}
        <div className="relative flex items-center justify-center py-1">
          <svg
            viewBox="0 0 168 168"
            className="w-[164px] h-[164px] -rotate-90 select-none"
            role="img"
            aria-label="Tier revenue distribution ring"
          >
            <circle
              cx="84"
              cy="84"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="14"
            />
            {totalSessions > 0 &&
              segments.map(({ item, dashLength, dashOffset }) => {
                const isSelected = item.id === selected?.id;
                return (
                  <motion.circle
                    key={item.id}
                    cx="84"
                    cy="84"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={isSelected ? 17 : 12}
                    strokeLinecap="round"
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    initial={{ opacity: 0.4 }}
                    animate={{
                      opacity: isSelected ? 1 : 0.55,
                    }}
                    transition={{ duration: 0.35 }}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(item.id)}
                  />
                );
              })}
          </svg>

          {/* Center Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/55">
              {selected?.label.split(" ")[0] || "Mix"}
            </span>
            <span className="font-heading text-2xl font-bold text-white tabular-nums mt-0.5">
              {selected ? `${selected.sharePercent}%` : "0%"}
            </span>
            <span className="font-mono text-[10px] text-[#7ab2ff] tabular-nums mt-0.5">
              {selected ? `${selected.sessions} rooms` : "0 rooms"}
            </span>
          </div>
        </div>

        {/* Clickable Tier Breakdown Rows */}
        <div className="space-y-2" role="radiogroup" aria-label="Session tier mix">
          {tierMix.map((tier) => {
            const active = tier.id === selected?.id;
            return (
              <button
                key={tier.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedId(tier.id)}
                className={`w-full rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer border ${
                  active
                    ? "bg-white/10 border-[#7ab2ff]/40 text-white"
                    : "bg-white/[0.03] border-transparent text-white/75 hover:bg-white/[0.06]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: tier.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {tier.label}
                    </p>
                    <p className="font-mono text-[10px] text-white/50">
                      {tier.sessions} {tier.sessions === 1 ? "booking" : "bookings"}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-bold text-white tabular-nums">
                    {formatNairaFull(tier.revenue)}
                  </p>
                  <p className="font-mono text-[10px] text-[#7ab2ff] tabular-nums">
                    {tier.sharePercent}%
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </CubicleSpatialSurface>
  );
}
