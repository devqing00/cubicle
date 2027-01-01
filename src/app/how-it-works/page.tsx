"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Laptop,
  MessageSquare,
  Mic,
  Video,
  Wifi,
} from "@/components/ui/CubicleIcons";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import CTASection from "@/components/sections/CTASection";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
  FizensPillButton,
} from "@/components/motion/FizensPrimitives";
import { SessionTimelineConsole } from "@/components/studio/SessionTimelineConsole";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

const steps = [
  {
    number: "01",
    shortLabel: "Book",
    title: "Pick a Lesson & Time",
    description:
      "Choose a 30-min trial, 60-min Standard, or 90-min Intensive lesson in your local timezone.",
    detail: "No subscriptions · Calendar sync",
    previewTitle: "Thursday, Aug 14 · 14:30 WAT",
    previewSubtitle: "Standard (60 min) · Spanish DELE",
    previewMeta: "Free 24-hour reschedule",
    durationBadge: "10 sec booking",
  },
  {
    number: "02",
    shortLabel: "Meet Link",
    title: "Get Your Google Meet Link",
    description:
      "Your Meet link appears in your dashboard and WhatsApp right after booking.",
    detail: "Chrome, Safari, iOS & Android",
    previewTitle: "meet.google.com/cub-esp-409",
    previewSubtitle: "1-on-1 Google Meet link ready",
    previewMeta: "Reminder sent 30 min before",
    durationBadge: "Instant link",
  },
  {
    number: "03",
    shortLabel: "Speak Live",
    title: "Spend 70%+ of Class Speaking",
    description:
      "Practice real conversation around your exam or daily goals with live feedback.",
    detail: "1-on-1 feedback · No group classes",
    previewTitle: "Live Feedback · Subjunctive Practice",
    previewSubtitle: "“Espero que tengas…” — pronunciation & phrasing",
    previewMeta: "Private 1-on-1 lesson",
    durationBadge: "60m live",
  },
  {
    number: "04",
    shortLabel: "Recap",
    title: "Get WhatsApp Notes",
    description:
      "Receive phrase corrections and one short speaking prompt within an hour.",
    detail: "Sent on WhatsApp within 60 mins",
    previewTitle: "WhatsApp Recap Sent",
    previewSubtitle: "6 phrase upgrades + 3-minute prompt",
    previewMeta: "Rebook anytime",
    durationBadge: "+60m recap",
  },
];

const requirements = [
  {
    icon: Laptop,
    title: "Laptop, Tablet, or Phone",
    meta: "No downloads",
    description:
      "Join in your browser or the Google Meet app.",
  },
  {
    icon: Wifi,
    title: "Everyday Internet",
    meta: "Wi-Fi or 4G / 5G",
    description:
      "Works smoothly on standard mobile data.",
  },
  {
    icon: MessageSquare,
    title: "WhatsApp",
    meta: "Confirmations & notes",
    description:
      "For booking links, support, and lesson recaps.",
  },
];

export default function HowItWorksPage() {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const activeStep = steps[activeStepIdx];

  return (
    <div className="min-h-screen bg-white text-[#171717] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Hero Band + Interactive 60-Minute Scrubbable Live Room Console */}
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-20 sm:pb-24 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <MaskedTextReveal
                as="h1"
                text="How a lesson works."
                className="font-heading text-4xl sm:text-5xl lg:text-[60px] font-medium text-[#171717] leading-[1.06] tracking-[-0.035em]"
              />

              <FizensReveal delay={0.14} y={20}>
                <p className="text-base sm:text-lg text-[#52525b] leading-relaxed max-w-xl">
                  From booking to WhatsApp recap in four simple steps.
                </p>
              </FizensReveal>

              <FizensReveal delay={0.2} y={20} className="flex flex-wrap items-center gap-4 pt-2">
                <FizensPillButton
                  href="/signup?redirect=/dashboard/book"
                  label="Book Free Trial"
                  variant="cobalt"
                />
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium text-[#171717] hover:text-[#0040c1] transition-colors whitespace-nowrap"
                >
                  <span>View pricing</span>
                  <ArrowUpRight size={15} />
                </Link>
              </FizensReveal>
            </div>

            <ScrollScaleReveal
              yOffset={42}
              minScale={0.95}
              className="lg:col-span-6"
            >
              <SessionTimelineConsole />
            </ScrollScaleReveal>
          </div>
        </section>

        {/* Sticky Live Studio Pass + Interactive 4-Chapter Blueprint Rail */}
        <section className="bg-white py-20 sm:py-28 px-6">
          <div className="max-w-[1220px] mx-auto">
            <div className="max-w-2xl mb-14">
              <MaskedTextReveal
                text="Four steps from booking to speaking."
                className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-medium text-[#171717] tracking-[-0.03em] leading-[1.1]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Sticky Architectural Studio Pass */}
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <CubicleSpatialSurface
                  tone="cobalt"
                  enableTilt
                  apertureRadius={280}
                  className="rounded-[34px] fizens-cobalt-grid-bg text-white p-7 sm:p-9 shadow-[0_28px_72px_rgba(0,64,193,0.26)]"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between gap-3 text-xs text-blue-100/85">
                      <span className="font-mono uppercase tracking-[0.08em]">
                        Step {activeStep.number}
                      </span>
                      <span className="font-mono tabular-nums text-white">
                        {activeStep.durationBadge}
                      </span>
                    </div>

                    {/* Visual Stage Progress Segments */}
                    <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                      {steps.map((s, idx) => (
                        <div
                          key={s.number}
                          className={`h-1.5 rounded-full transition-colors ${
                            idx <= activeStepIdx ? "bg-white" : "bg-white/25"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Crisp Ticket Artifact */}
                    <div className="rounded-[24px] bg-white text-[#171717] p-6 sm:p-7 min-h-[210px] flex flex-col justify-between gap-5 shadow-[0_14px_34px_rgba(3,12,38,0.18)]">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeStep.number}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -12 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="space-y-4"
                        >
                          <div className="flex items-center justify-between text-xs text-[#0040c1] font-medium">
                            <span className="inline-flex items-center gap-2">
                              {activeStepIdx === 0 && <Calendar size={14} />}
                              {activeStepIdx === 1 && <Video size={14} />}
                              {activeStepIdx === 2 && <Mic size={14} />}
                              {activeStepIdx === 3 && <MessageSquare size={14} />}
                              {activeStep.shortLabel}
                            </span>
                            <span className="font-mono text-[#71717a] inline-flex items-center gap-1">
                              <Clock size={12} />
                              Cubicle
                            </span>
                          </div>

                          <div>
                            <p className="font-heading text-xl sm:text-2xl font-semibold text-[#171717] tracking-[-0.02em]">
                              {activeStep.previewTitle}
                            </p>
                            <p className="text-sm text-[#52525b] mt-1.5 leading-relaxed">
                              {activeStep.previewSubtitle}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-dashed border-[#dbe6fb] flex items-center justify-between gap-3 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#0040c1]">
                              <Check size={14} strokeWidth={2.5} />
                              {activeStep.previewMeta}
                            </span>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveStepIdx(
                            (prev) => (prev - 1 + steps.length) % steps.length
                          )
                        }
                        className="px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        ← Previous
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveStepIdx((prev) => (prev + 1) % steps.length)
                        }
                        className="px-4 py-2 rounded-full cubicle-btn-glass text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Next stage →
                      </button>
                    </div>
                  </div>
                </CubicleSpatialSurface>
              </div>

              {/* Right Interactive 4-Step Editorial Chapter List */}
              <div className="lg:col-span-7 space-y-4">
                {steps.map((step, idx) => {
                  const isActive = idx === activeStepIdx;
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      aria-pressed={isActive}
                      className={`w-full text-left rounded-[28px] p-7 sm:p-8 transition-all cursor-pointer flex flex-col sm:flex-row items-start gap-5 sm:gap-7 ${
                        isActive
                          ? "bg-[#eff4ff] shadow-[0_14px_36px_rgba(0,64,193,0.1)]"
                          : "bg-[#f8faff] hover:bg-[#f3f7ff]"
                      }`}
                    >
                      <span
                        className={`font-heading text-4xl sm:text-5xl font-semibold tabular-nums tracking-[-0.04em] transition-colors shrink-0 ${
                          isActive ? "text-[#0040c1]" : "text-[#0040c1]/25"
                        }`}
                      >
                        {step.number}
                      </span>

                      <div className="space-y-2.5 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-heading text-xl sm:text-2xl font-medium text-[#171717] tracking-[-0.02em]">
                            {step.title}
                          </h3>
                          <span className="font-mono text-[11px] text-[#0040c1] shrink-0">
                            {step.durationBadge}
                          </span>
                        </div>
                        <p className="text-sm sm:text-[15px] text-[#52525b] leading-relaxed">
                          {step.description}
                        </p>
                        <p className="text-xs font-mono text-[#71717a] pt-1">
                          {step.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Midnight-Cobalt Spatial Hardware Readiness Band */}
        <section className="bg-white py-8 sm:py-16 px-6">
          <div className="max-w-[1220px] mx-auto">
            <ScrollScaleReveal yOffset={50} minScale={0.95}>
              <CubicleSpatialSurface
                tone="midnight"
                apertureRadius={320}
                className="rounded-[36px] cubicle-surface-midnight p-8 sm:p-12 lg:p-14"
              >
                <div className="space-y-10">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="max-w-xl">
                      <h2 className="font-heading text-3xl sm:text-4xl font-medium text-white tracking-[-0.03em]">
                        What you need to join
                      </h2>
                    </div>

                    <FizensPillButton
                      href="/signup?redirect=/dashboard/book"
                      label="Book Free Trial"
                      variant="white"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {requirements.map((req) => {
                      const Icon = req.icon;
                      return (
                        <div
                          key={req.title}
                          className="rounded-[24px] bg-white/[0.06] border border-white/10 p-6 sm:p-7 space-y-4 backdrop-blur-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="w-10 h-10 rounded-xl cubicle-surface-cobalt flex items-center justify-center">
                              <Icon size={18} />
                            </span>
                            <span className="text-[11px] font-mono text-blue-200/75">
                              {req.meta}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-heading text-lg font-medium text-white mb-1.5">
                              {req.title}
                            </h3>
                            <p className="text-sm text-blue-100/72 leading-relaxed">
                              {req.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CubicleSpatialSurface>
            </ScrollScaleReveal>
          </div>
        </section>

        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
