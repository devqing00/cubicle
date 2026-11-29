"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import PricingSection from "@/components/sections/PricingSection";
import FAQSection from "@/components/sections/FAQSection";
import CTASection from "@/components/sections/CTASection";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import {
  computeComparisonMetrics,
  type CompetitorMode,
} from "@/lib/marketing-data";
import { TuitionSynthesizer } from "@/components/studio/TuitionSynthesizer";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

export default function PricingPage() {
  useSmoothScroll();
  const [competitor, setCompetitor] = useState<CompetitorMode>("schools");
  const metrics = computeComparisonMetrics(competitor);

  return (
    <div className="min-h-screen bg-white text-[#171717] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Hero Band + Interactive Tuition & CEFR Velocity Synthesizer */}
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-16 sm:pb-20 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <FizensReveal y={18} blur={false}>
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                  Transparent Tuition
                </p>
              </FizensReveal>

              <MaskedTextReveal
                as="h1"
                text="Pay per session. No auto-renewals."
                className="font-heading text-4xl sm:text-5xl lg:text-[62px] font-medium text-[#171717] leading-[1.05] tracking-[-0.035em]"
              />

              <FizensReveal delay={0.14} y={20}>
                <p className="text-base sm:text-lg text-[#52525b] leading-relaxed max-w-xl">
                  Start with a free 30-minute trial on Google Meet. Pick your lesson length and weekly pace to estimate your monthly cost and progress.
                </p>
              </FizensReveal>

              <FizensReveal
                delay={0.2}
                y={20}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#52525b]"
              >
                <span className="font-medium text-[#171717]">
                  ₦0 First 30-Min Trial
                </span>
                <span aria-hidden="true">·</span>
                <span>Paystack Naira &amp; Card Checkout</span>
                <span aria-hidden="true">·</span>
                <span>24h Penalty-Free Shifts</span>
              </FizensReveal>
            </div>

            <ScrollScaleReveal
              yOffset={42}
              minScale={0.95}
              className="lg:col-span-6"
            >
              <TuitionSynthesizer />
            </ScrollScaleReveal>
          </div>
        </section>

        {/* Core 3-Tier Interactive Pricing Section */}
        <PricingSection />

        {/* Interactive Architectural Visual Comparison Lens */}
        <section className="bg-white py-16 sm:py-24 px-6">
          <div className="max-w-[1220px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <FizensReveal y={16} blur={false}>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                    Side-By-Side Proof
                  </p>
                </FizensReveal>
                <MaskedTextReveal
                  text="Why per-session coaching beats rigid alternatives."
                  className="font-heading text-3xl sm:text-4xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.12]"
                />
              </div>

              {/* Competitor Mode Switcher */}
              <div
                role="tablist"
                aria-label="Compare Cubicle against"
                className="inline-flex items-center p-1.5 rounded-full bg-[#f3f7ff] self-start md:self-auto"
              >
                {(
                  [
                    { id: "schools", label: "vs. Group Schools" },
                    { id: "apps", label: "vs. Streak Apps" },
                  ] as const
                ).map((mode) => {
                  const active = competitor === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCompetitor(mode.id)}
                      className={`relative px-5 py-2.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? "text-white"
                          : "text-[#52525b] hover:text-[#171717]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="pricing-compare-mode"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#0040c1]"
                        />
                      )}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ScrollScaleReveal yOffset={40} minScale={0.96}>
              <CubicleSpatialSurface
                tone="ice"
                apertureRadius={320}
                className="rounded-[34px] bg-[#f3f7ff] p-6 sm:p-9 lg:p-10"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {metrics.map((metric) => (
                    <div
                      key={metric.id}
                      className="rounded-[24px] bg-white p-6 sm:p-7 space-y-5 shadow-[0_10px_28px_rgba(0,64,193,0.05)]"
                    >
                      <div className="space-y-1">
                        <h3 className="font-heading text-lg font-medium text-[#171717]">
                          {metric.label}
                        </h3>
                        <p className="text-xs text-[#52525b] leading-relaxed">
                          {metric.takeaway}
                        </p>
                      </div>

                      <div className="space-y-3.5">
                        {/* Cubicle Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0040c1]">
                              Cubicle 1-on-1
                            </span>
                            <span className="font-mono font-semibold text-[#0040c1] tabular-nums">
                              {metric.cubicleDisplay}
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#eff4ff] overflow-hidden">
                            <motion.div
                              animate={{ width: `${metric.cubicleFill}%` }}
                              transition={{
                                type: "spring",
                                stiffness: 220,
                                damping: 26,
                              }}
                              className="h-full rounded-full bg-gradient-to-r from-[#0040c1] to-[#2970ff]"
                            />
                          </div>
                        </div>

                        {/* Competitor Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#71717a]">
                              {competitor === "schools"
                                ? "Group Language Schools"
                                : "Gamified Streak Apps"}
                            </span>
                            <span
                              data-testid={`competitor-val-${metric.id}`}
                              className="font-mono text-[#71717a] tabular-nums"
                            >
                              {metric.competitorDisplay}
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#f4f4f5] overflow-hidden">
                            <motion.div
                              animate={{ width: `${metric.competitorFill}%` }}
                              transition={{
                                type: "spring",
                                stiffness: 220,
                                damping: 26,
                              }}
                              className="h-full rounded-full bg-[#cbd5e1]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CubicleSpatialSurface>
            </ScrollScaleReveal>
          </div>
        </section>

        <FAQSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
