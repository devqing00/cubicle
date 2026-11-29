"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BillingMode, PRICING_TIERS, computeTierPricing } from "@/lib/marketing-data";
import {
  FizensPillButton,
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

export default function PricingSection() {
  const [billingMode, setBillingMode] = useState<BillingMode>("single");

  return (
    <section id="pricing" className="bg-white py-24 sm:py-32 px-6">
      <div className="max-w-[1220px] mx-auto">
        {/* Centered Fizens Header + Mode Switcher */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-6">
          <div>
            <FizensReveal y={24} blur={false}>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
                Pricing
              </p>
            </FizensReveal>
            <MaskedTextReveal
              text="Start Free. Pay Per Session With Total Control."
              className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1]"
            />
          </div>

          <FizensReveal delay={0.12} y={28}>
          <div
            className="inline-flex items-center gap-1 p-1.5 rounded-full bg-[#f3f7ff]"
            role="tablist"
            aria-label="Session billing format"
          >
            <button
              type="button"
              role="tab"
              aria-selected={billingMode === "single"}
              onClick={() => setBillingMode("single")}
              className={`relative px-5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                billingMode === "single" ? "text-white" : "text-[#52525b] hover:text-[#171717]"
              }`}
            >
              {billingMode === "single" && (
                <motion.span
                  layoutId="pricing-billing-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#0040c1]"
                />
              )}
              <span className="relative z-10">Single Session</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={billingMode === "bundle"}
              onClick={() => setBillingMode("bundle")}
              className={`relative px-5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                billingMode === "bundle" ? "text-white" : "text-[#52525b] hover:text-[#171717]"
              }`}
            >
              {billingMode === "bundle" && (
                <motion.span
                  layoutId="pricing-billing-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#0040c1]"
                />
              )}
              <span className="relative z-10">4-Session Pack · Save 10%</span>
            </button>
          </div>
          </FizensReveal>
        </div>

        {/* 3 Fizens Luminous Pricing Cards (Ice-Blue Side Cards + Electric Cobalt Center Card) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier, idx) => {
            const computed = computeTierPricing(tier, billingMode);
            const isPopular = tier.highlighted;

            return (
              <ScrollScaleReveal
                key={tier.id}
                yOffset={isPopular ? 118 : 76}
                xOffset={idx === 0 ? -52 : idx === 2 ? 52 : 0}
                minScale={isPopular ? 0.84 : 0.87}
                rotateFrom={idx === 0 ? -4.5 : idx === 2 ? 4.5 : 0}
                rotateXFrom={14}
                delay={idx * 0.09}
                className="flex"
              >
                <motion.div
                  whileHover={{ y: -7, scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className={`w-full rounded-[32px] p-8 sm:p-9 flex flex-col justify-between transition-shadow ${
                    isPopular
                      ? "fizens-cobalt-grid-bg text-white shadow-[0_28px_64px_rgba(0,64,193,0.28)]"
                      : "bg-[#f3f7ff] text-[#171717] hover:shadow-[0_18px_42px_rgba(0,64,193,0.08)]"
                  }`}
                >
                  <div>
                    {/* Top Metadata Line */}
                    <div className="flex items-center justify-between text-xs mb-6">
                      <span
                        className={`font-semibold ${
                          isPopular ? "text-blue-200" : "text-[#0040c1]"
                        }`}
                      >
                        {tier.tag}
                      </span>
                      <span
                        className={`font-mono ${
                          isPopular ? "text-blue-200" : "text-[#71717a]"
                        }`}
                      >
                        {tier.durationMinutes} min
                      </span>
                    </div>

                    {/* Animated Price Flip Readout */}
                    <div className="flex items-baseline gap-2.5 mb-1.5 overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={`${tier.id}-${billingMode}`}
                          initial={{ y: 18, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -18, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className={`font-heading text-4xl sm:text-5xl font-medium tracking-[-0.03em] tabular-nums inline-block ${
                            isPopular ? "text-white" : "text-[#171717]"
                          }`}
                        >
                          {computed.formattedPrice}
                        </motion.span>
                      </AnimatePresence>
                      {computed.savingsLabel && (
                        <span
                          className={`text-xs font-medium ${
                            isPopular ? "text-blue-100" : "text-[#0040c1]"
                          }`}
                        >
                          · {computed.savingsLabel}
                        </span>
                      )}
                    </div>

                    <p
                      className={`font-mono text-xs mb-6 pb-6 border-b ${
                        isPopular
                          ? "text-blue-100/80 border-white/15"
                          : "text-[#71717a] border-[#dbe6fb]"
                      }`}
                    >
                      {computed.subtitle}
                    </p>

                    <h3
                      className={`font-heading text-xl font-medium mb-2 ${
                        isPopular ? "text-white" : "text-[#171717]"
                      }`}
                    >
                      {tier.name}
                    </h3>

                    <p
                      className={`text-sm leading-relaxed mb-7 ${
                        isPopular ? "text-blue-100" : "text-[#52525b]"
                      }`}
                    >
                      {tier.description}
                    </p>

                    <ul className="space-y-3 mb-9">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              isPopular
                                ? "bg-white/15 text-white"
                                : "bg-white text-[#0040c1]"
                            }`}
                          >
                            <Check size={12} strokeWidth={2.5} />
                          </span>
                          <span className={isPopular ? "text-blue-50" : "text-[#3f3f46]"}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <FizensPillButton
                    href="/signup?redirect=/dashboard/book"
                    label={tier.cta}
                    variant={isPopular ? "white" : "cobalt"}
                    className="w-full"
                  />
                </motion.div>
              </ScrollScaleReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
