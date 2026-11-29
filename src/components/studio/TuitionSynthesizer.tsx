"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  computeStudyPlanEstimate,
  formatNgn,
  type BillingMode,
} from "@/lib/marketing-data";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import { FizensPillButton } from "@/components/motion/FizensPrimitives";

const CEFR_BANDS = [
  { code: "A1", baseHeight: 28 },
  { code: "A2", baseHeight: 44 },
  { code: "B1", baseHeight: 62 },
  { code: "B2", baseHeight: 80 },
  { code: "C1", baseHeight: 96 },
];

export function TuitionSynthesizer() {
  const [tierId, setTierId] = useState<"standard" | "intensive">("standard");
  const [sessionsPerWeek, setSessionsPerWeek] = useState<1 | 2 | 3>(2);
  const [billingMode, setBillingMode] = useState<BillingMode>("bundle");

  const estimate = computeStudyPlanEstimate(tierId, sessionsPerWeek);
  const activeTotalNgn =
    billingMode === "bundle"
      ? estimate.discountedMonthlyNgn
      : estimate.rawMonthlyNgn;

  // Highlighted trajectory bars expand with pace & format depth
  const activeBands =
    sessionsPerWeek === 3 ? 5 : sessionsPerWeek === 2 ? 4 : 3;

  return (
    <CubicleSpatialSurface
      tone="midnight"
      enableTilt
      apertureRadius={310}
      className="rounded-[34px] bg-[#060f26] text-white p-7 sm:p-9 shadow-[0_32px_84px_rgba(6,15,38,0.28)]"
    >
      <div className="space-y-6">
        {/* Instrument Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-[#7aa8ff]">
              Monthly Lesson Estimator
            </p>
            <p className="text-xs text-blue-100/70 mt-0.5">
              Choose your lesson length and weekly pace to estimate your monthly cost
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Billing mode"
            className="inline-flex items-center p-1 rounded-full bg-white/[0.08]"
          >
            {(
              [
                { id: "bundle", label: "4-Pack (-10%)" },
                { id: "single", label: "Single" },
              ] as const
            ).map((opt) => {
              const active = billingMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBillingMode(opt.id)}
                  className={`relative px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active ? "text-[#060f26]" : "text-blue-100/75 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="synth-billing-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dual Tactile Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-[11px] font-mono text-blue-200/70">
              Lesson Length
            </span>
            <div
              role="tablist"
              aria-label="Session format"
              className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/[0.07]"
            >
              {(
                [
                  { id: "standard", label: "60m Standard" },
                  { id: "intensive", label: "90m Intensive" },
                ] as const
              ).map((opt) => {
                const active = tierId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTierId(opt.id)}
                    className={`relative py-2.5 px-3 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active ? "text-[#060f26]" : "text-blue-100 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pricing-calc-tier"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-white"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[11px] font-mono text-blue-200/70">
              Weekly Pace
            </span>
            <div
              role="tablist"
              aria-label="Sessions per week"
              className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/[0.07]"
            >
              {([1, 2, 3] as const).map((count) => {
                const active = sessionsPerWeek === count;
                return (
                  <button
                    key={count}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSessionsPerWeek(count)}
                    className={`relative py-2.5 px-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active ? "text-white" : "text-blue-100 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pricing-calc-cadence"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#0040c1]"
                      />
                    )}
                    <span className="relative z-10">{count}× / wk</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sculptural CEFR Velocity Pillar Readout + Rolling Price */}
        <div className="rounded-[24px] bg-white/[0.06] border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-end">
            <div className="sm:col-span-7 space-y-1.5">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${tierId}-${sessionsPerWeek}-${billingMode}`}
                  data-testid="synthesizer-total"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="font-heading text-4xl sm:text-[42px] font-semibold text-white tracking-[-0.035em] tabular-nums leading-none"
                >
                  {formatNgn(activeTotalNgn)}
                </motion.p>
              </AnimatePresence>

              <p className="text-xs text-blue-100/72 tabular-nums pt-1">
                {estimate.monthlySessions} live rooms · {estimate.monthlyHours} speaking hours / month
              </p>

              {billingMode === "bundle" ? (
                <p className="text-xs font-medium text-[#8cb4ff] tabular-nums">
                  You save {formatNgn(estimate.monthlySavingsNgn)} vs. single rate (
                  <span className="line-through opacity-65">
                    {formatNgn(estimate.rawMonthlyNgn)}
                  </span>
                  )
                </p>
              ) : (
                <p className="text-xs text-blue-200/65">
                  Switch to 4-Pack above to save {formatNgn(estimate.monthlySavingsNgn)}/month
                </p>
              )}
            </div>

            {/* 5-Pillar CEFR Velocity Bar Sculpture */}
            <div className="sm:col-span-5 flex items-end justify-between gap-2 h-24 pt-2">
              {CEFR_BANDS.map((band, idx) => {
                const isLit = idx < activeBands;
                const boost = tierId === "intensive" ? 10 : 0;
                const targetHeight = Math.min(100, band.baseHeight + (isLit ? boost : -8));
                return (
                  <div
                    key={band.code}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-1.5"
                  >
                    <motion.div
                      animate={{
                        height: `${targetHeight}%`,
                        opacity: isLit ? 1 : 0.28,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 240,
                        damping: 22,
                        delay: idx * 0.03,
                      }}
                      className={`w-full rounded-t-lg ${
                        isLit
                          ? "bg-gradient-to-t from-[#0040c1] via-[#2970ff] to-[#98beff]"
                          : "bg-white/20"
                      }`}
                    />
                    <span
                      className={`text-[10px] font-mono ${
                        isLit ? "text-white" : "text-blue-200/45"
                      }`}
                    >
                      {band.code}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-100/80">
            <span>{estimate.cefrMilestoneLabel}</span>
            <FizensPillButton
              href="/signup?redirect=/dashboard/book"
              label="Start Free Trial"
              variant="white"
            />
          </div>
        </div>
      </div>
    </CubicleSpatialSurface>
  );
}
