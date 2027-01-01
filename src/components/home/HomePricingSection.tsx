"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  MessageSquare,
  Minus,
  Plus,
} from "@/components/ui/CubicleIcons";
import {
  BillingMode,
  HOME_FAQS,
  PRICING_TIERS,
  computeTierPricing,
} from "@/lib/marketing-data";
import {
  CUBICLE_EASE,
  MagneticCta,
  SlidingPrice,
} from "@/components/home/HomePrimitives";

export default function HomePricingSection() {
  const [billingMode, setBillingMode] = useState<BillingMode>("single");
  const [openFaq, setOpenFaq] = useState<string | null>(HOME_FAQS[0]?.id ?? null);
  const prefersReduced = useReducedMotion();

  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348000000000";
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hi Cubicle, I'd like to ask about booking a 1-on-1 language lesson."
  )}`;

  return (
    <section
      id="pricing"
      className="bg-[#fcfaf7] pt-16 sm:pt-24 pb-24 sm:pb-32 overflow-x-clip scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Header + Tactile Billing Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-heading text-[2.2rem] sm:text-[3.25rem] font-medium text-[#0b1224] leading-[1.06] tracking-[-0.035em] text-balance">
              Simple pricing. Start free.
            </h2>
            <p className="text-[15.5px] text-[#3a4256] leading-relaxed">
              Pay per lesson or save 10% with a 4-session pack. Zero auto-renewal.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Session billing format"
            className="inline-flex self-start lg:self-auto items-center gap-1 p-1.5 rounded-full bg-[#efeae0] border border-[#e0d9ca]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={billingMode === "single"}
              onClick={() => setBillingMode("single")}
              className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                billingMode === "single"
                  ? "text-white"
                  : "text-[#434b5e] hover:text-[#0b1224]"
              }`}
            >
              {billingMode === "single" && (
                <motion.span
                  layoutId="home-pricing-mode"
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 rounded-full cubicle-surface-cobalt"
                />
              )}
              <span className="relative z-10">Single Session</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={billingMode === "bundle"}
              onClick={() => setBillingMode("bundle")}
              className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                billingMode === "bundle"
                  ? "text-white"
                  : "text-[#434b5e] hover:text-[#0b1224]"
              }`}
            >
              {billingMode === "bundle" && (
                <motion.span
                  layoutId="home-pricing-mode"
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 rounded-full cubicle-surface-cobalt"
                />
              )}
              <span className="relative z-10">4-Session Pack · -10%</span>
            </button>
          </div>
        </div>

        {/* Full-Width ₦0 Free Trial Welcome Strip + Balanced 2-Column Paid Grid */}
        {(() => {
          const trialTier = PRICING_TIERS.find((t) => t.id === "trial");
          const paidTiers = PRICING_TIERS.filter((t) => t.id !== "trial");

          return (
            <div className="space-y-6">
              {trialTier && (
                <div className="rounded-[30px] bg-white border border-[#e3ddd2] p-7 sm:p-9 shadow-[0_14px_40px_-20px_rgba(11,18,36,0.1)] grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                  <div className="lg:col-span-5 space-y-2">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold text-[#0038d6]">
                        {trialTier.tag}
                      </span>
                      <span className="font-mono text-[#5d6474] tabular-nums">
                        {trialTier.durationMinutes} min · First session
                      </span>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <h3 className="font-heading text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#0b1224]">
                        {trialTier.name}
                      </h3>
                      <span className="font-heading text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#0038d6] tabular-nums">
                        ₦0
                      </span>
                    </div>
                    <p className="text-sm text-[#3a4256] leading-relaxed max-w-md">
                      {trialTier.description}
                    </p>
                  </div>

                  <ul className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
                    {trialTier.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-sm text-[#1e2638]"
                      >
                        <Check className="w-4 h-4 text-[#0038d6] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="lg:col-span-3 flex lg:justify-end">
                    <MagneticCta className="w-full lg:w-auto" strength={4}>
                      <Link
                        href="/signup?redirect=/dashboard/book"
                        className="group w-full lg:w-auto inline-flex items-center justify-between gap-4 pl-6 pr-2.5 py-2.5 rounded-full cubicle-btn-primary text-sm font-medium whitespace-nowrap"
                      >
                        <span>{trialTier.cta}</span>
                        <span className="w-8 h-8 rounded-full bg-white/95 text-[#0038d6] flex items-center justify-center transition-transform duration-300 group-hover:rotate-12">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </Link>
                    </MagneticCta>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {paidTiers.map((tier) => {
                  const computed = computeTierPricing(tier, billingMode);
                  const isPopular = tier.highlighted;

                  return (
                    <motion.div
                      key={tier.id}
                      whileHover={prefersReduced ? undefined : { y: -6 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      className={`rounded-[30px] p-7 sm:p-10 flex flex-col justify-between gap-8 ${
                        isPopular
                          ? "fizens-cobalt-grid-bg text-white"
                          : "bg-white border border-[#e3ddd2] text-[#0b1224] shadow-[0_14px_40px_-20px_rgba(11,18,36,0.12)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-6">
                          <span
                            className={`font-semibold ${
                              isPopular ? "text-blue-100" : "text-[#0038d6]"
                            }`}
                          >
                            {tier.tag}
                          </span>
                          <span
                            className={`font-mono tabular-nums ${
                              isPopular ? "text-blue-100/85" : "text-[#5d6474]"
                            }`}
                          >
                            {tier.durationMinutes} min
                          </span>
                        </div>

                        <h3
                          className={`font-heading text-2xl sm:text-[1.7rem] font-medium tracking-[-0.02em] mb-3 ${
                            isPopular ? "text-white" : "text-[#0b1224]"
                          }`}
                        >
                          {tier.name}
                        </h3>

                        <div className="flex items-baseline gap-2.5 mb-2">
                          <SlidingPrice
                            value={computed.formattedPrice}
                            className={`font-heading text-4xl sm:text-5xl font-medium tracking-[-0.03em] ${
                              isPopular ? "text-white" : "text-[#0b1224]"
                            }`}
                          />
                          {computed.savingsLabel && (
                            <span
                              className={`text-xs font-medium ${
                                isPopular ? "text-blue-100" : "text-[#0038d6]"
                              }`}
                            >
                              {computed.savingsLabel}
                            </span>
                          )}
                        </div>

                        <p
                          className={`font-mono text-xs pb-6 mb-6 border-b ${
                            isPopular
                              ? "text-blue-100/80 border-white/18"
                              : "text-[#5d6474] border-[#ece7dc]"
                          }`}
                        >
                          {computed.subtitle}
                        </p>

                        <p
                          className={`text-sm leading-relaxed mb-6 ${
                            isPopular ? "text-blue-50/90" : "text-[#3a4256]"
                          }`}
                        >
                          {tier.description}
                        </p>

                        <ul className="space-y-3">
                          {tier.features.map((feat) => (
                            <li
                              key={feat}
                              className={`flex items-start gap-2.5 text-sm ${
                                isPopular ? "text-white/95" : "text-[#1e2638]"
                              }`}
                            >
                              <Check
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  isPopular ? "text-blue-100" : "text-[#0038d6]"
                                }`}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <MagneticCta className="w-full" strength={4}>
                        <Link
                          href="/signup?redirect=/dashboard/book"
                          className={`group w-full inline-flex items-center justify-between pl-6 pr-2.5 py-2.5 rounded-full text-sm font-medium transition-all ${
                            isPopular ? "cubicle-btn-glass" : "cubicle-btn-primary"
                          }`}
                        >
                          <span>{tier.cta}</span>
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 ${
                              isPopular
                                ? "cubicle-surface-cobalt"
                                : "bg-white/95 text-[#0038d6]"
                            }`}
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </Link>
                      </MagneticCta>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Compact Editorial FAQ Accordion */}
        <div className="mt-24 sm:mt-28 max-w-3xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-4xl font-medium text-[#0b1224] tracking-[-0.03em] text-center mb-10">
            Quick answers before you book.
          </h2>

          <div className="border-t border-[#ddd6c8]">
            {HOME_FAQS.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id} className="border-b border-[#ddd6c8]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    className="w-full py-5 sm:py-6 text-left flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <span className="font-heading text-base sm:text-lg font-medium text-[#0b1224] group-hover:text-[#0038d6] transition-colors">
                      {item.question}
                    </span>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "cubicle-surface-cobalt"
                          : "cubicle-surface-glass text-[#0038d6]"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={
                          prefersReduced
                            ? { height: "auto", opacity: 1 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: CUBICLE_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pr-12 text-sm sm:text-[15px] text-[#3a4256] leading-relaxed">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing Midnight CTA Banner + Direct WhatsApp Touchpoint */}
        <div className="mt-20 sm:mt-24 rounded-[34px] cubicle-surface-midnight px-7 py-12 sm:px-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-white leading-[1.08] tracking-[-0.03em] text-balance">
              Ready for your first real conversation?
            </h2>
            <p className="text-sm sm:text-base text-blue-100/78 leading-relaxed">
              Book your free 30-minute trial on Google Meet—or send a quick
              question straight on WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <MagneticCta>
              <Link
                href="/signup?redirect=/dashboard/book"
                className="group cubicle-btn-glass inline-flex items-center gap-2.5 pl-6 pr-2.5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap"
              >
                <span>Book Free Trial</span>
                <span className="w-8 h-8 rounded-full cubicle-surface-cobalt flex items-center justify-center transition-transform duration-300 group-hover:rotate-12">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </Link>
            </MagneticCta>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="cubicle-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
