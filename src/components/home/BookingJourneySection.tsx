"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  ShieldCheck,
  Video,
} from "@/components/ui/CubicleIcons";
import { CUBICLE_EASE } from "@/components/home/HomePrimitives";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface JourneyStep {
  num: string;
  title: string;
  description: string;
  summaryTitle: string;
  summaryMeta: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: "01",
    title: "Choose your language & session length",
    description:
      "Start with a ₦0 30-minute diagnostic trial, or jump straight into 60-min Standard or 90-min Intensive lessons—no subscription required.",
    summaryTitle: "Pick Your Format",
    summaryMeta: "No card needed for trial",
  },
  {
    num: "02",
    title: "Reserve a live slot in your timezone",
    description:
      "See real tutor availability converted automatically between Lagos (WAT) and your local clock, then lock in your slot in seconds.",
    summaryTitle: "Live Availability",
    summaryMeta: "Auto timezone sync",
  },
  {
    num: "03",
    title: "WhatsApp verification & instant Meet link",
    description:
      "Your booking is confirmed on WhatsApp to prevent bots and hold your coach's calendar—and your Google Meet link is created immediately.",
    summaryTitle: "WhatsApp Verified",
    summaryMeta: "Meet link delivered",
  },
  {
    num: "04",
    title: "Speak live & keep your recap notes",
    description:
      "Spend 70%+ of the hour talking. Right after class, phrase fixes and your next speaking prompt arrive directly on WhatsApp and your dashboard.",
    summaryTitle: "Post-Lesson Notes",
    summaryMeta: "Saved for review",
  },
];

export default function BookingJourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const prefersReduced = useReducedMotion();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-journey-step]");
        items.forEach((el, idx) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 58%",
            end: "bottom 42%",
            onEnter: () => setActiveStep(idx),
            onEnterBack: () => setActiveStep(idx),
          });
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const current = JOURNEY_STEPS[activeStep];

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="bg-[#f4f1ea] py-24 sm:py-32 lg:py-36 overflow-x-clip scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl mb-14 sm:mb-20">
          <h2 className="font-heading text-[2.2rem] sm:text-[3.25rem] lg:text-[3.65rem] font-medium text-[#0b1224] leading-[1.06] tracking-[-0.035em] text-balance">
            From first click to speaking live in four clear steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: Scroll-Tracked & Clickable Journey Chapters */}
          <div className="lg:col-span-6 border-t border-[#d8d1c2]">
            {JOURNEY_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  data-journey-step
                  onClick={() => setActiveStep(idx)}
                  aria-current={isActive ? "step" : undefined}
                  className="w-full text-left py-8 sm:py-10 border-b border-[#d8d1c2] transition-opacity cursor-pointer group"
                >
                  <div className="flex items-start gap-5 sm:gap-7">
                    <span
                      className={`font-mono text-xs tabular-nums pt-2 shrink-0 transition-colors ${
                        isActive
                          ? "text-[#0038d6] font-semibold"
                          : "text-[#7a7e8a]"
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="space-y-2.5">
                      <h3
                        className={`font-heading text-xl sm:text-2xl font-medium tracking-[-0.02em] leading-snug transition-colors ${
                          isActive
                            ? "text-[#0b1224]"
                            : "text-[#575d6c] group-hover:text-[#0b1224]"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p
                        className={`text-sm sm:text-[15px] leading-relaxed max-w-[46ch] transition-colors ${
                          isActive ? "text-[#3a4256]" : "text-[#696f7d]"
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Midnight Verification Console */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 self-start">
            <div className="rounded-[32px] cubicle-surface-midnight p-6 sm:p-8 flex flex-col justify-between min-h-[420px]">
              {/* Top Status Bar */}
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/12">
                <div>
                  <p className="font-heading text-base font-medium text-white">
                    {current.summaryTitle}
                  </p>
                  <p className="text-xs text-blue-200/75 mt-0.5">
                    {current.summaryMeta}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#9ec5ff] tabular-nums">
                  {current.num} / 04
                </span>
              </div>

              {/* Crossfading Step Artifact (Zero CLS) */}
              <div className="relative py-7 flex-1 flex flex-col justify-center">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeStep}
                    initial={
                      prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }
                    }
                    transition={{ duration: 0.24, ease: CUBICLE_EASE }}
                    className="space-y-4"
                  >
                    {activeStep === 0 && (
                      <div className="space-y-3">
                        {[
                          { label: "Free Trial · 30m", price: "₦0", active: true },
                          { label: "Standard · 60m", price: "₦15,000", active: false },
                          { label: "Intensive · 90m", price: "₦25,000", active: false },
                        ].map((row) => (
                          <div
                            key={row.label}
                            className={`rounded-2xl px-5 py-4 flex items-center justify-between ${
                              row.active
                                ? "cubicle-surface-cobalt"
                                : "bg-white/6 border border-white/10 text-blue-100/85"
                            }`}
                          >
                            <span className="text-sm font-medium">
                              {row.label}
                            </span>
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              {row.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeStep === 1 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs text-blue-200/80">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#7ab2ff]" />
                            <span>Thursday, Next Available</span>
                          </span>
                          <span className="font-mono">WAT · Local</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {[
                            { time: "10:00", picked: false },
                            { time: "12:30", picked: false },
                            { time: "14:30", picked: true },
                            { time: "16:00", picked: false },
                            { time: "18:30", picked: false },
                            { time: "20:00", picked: false },
                          ].map((slot) => (
                            <div
                              key={slot.time}
                              className={`rounded-xl px-4 py-3 font-mono text-sm font-semibold tabular-nums flex items-center justify-between ${
                                slot.picked
                                  ? "cubicle-surface-cobalt"
                                  : "bg-white/6 border border-white/10 text-blue-100/80"
                              }`}
                            >
                              <span>{slot.time}</span>
                              {slot.picked && <Check className="w-3.5 h-3.5" />}
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-blue-200/70 inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Times automatically match your browser clock.</span>
                        </p>
                      </div>
                    )}

                    {activeStep === 2 && (
                      <div className="space-y-3.5">
                        <div className="rounded-2xl bg-white/8 border border-white/12 p-5 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-2 text-emerald-300 font-semibold">
                              <ShieldCheck className="w-4 h-4" />
                              <span>WhatsApp Verified</span>
                            </span>
                            <span className="font-mono text-blue-200/65">
                              Just now
                            </span>
                          </div>
                          <p className="text-sm text-white/90 leading-relaxed">
                            Your 30-min trial is confirmed with Adaora. Your
                            private Google Meet room is ready below.
                          </p>
                        </div>

                        <div className="rounded-2xl cubicle-surface-cobalt px-5 py-4 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Video className="w-4 h-4 shrink-0" />
                            <span className="font-mono text-xs sm:text-sm truncate">
                              meet.google.com/cub-esp
                            </span>
                          </div>
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        </div>
                      </div>
                    )}

                    {activeStep === 3 && (
                      <div className="space-y-3.5">
                        <div className="rounded-2xl bg-white/8 border border-white/12 p-5 space-y-3">
                          <div className="flex items-center gap-2.5 text-sm font-medium text-white">
                            <MessageSquare className="w-4 h-4 text-[#7ab2ff]" />
                            <span>Session Recap Saved</span>
                          </div>
                          <ul className="space-y-2 text-xs sm:text-sm text-blue-100/85">
                            <li className="flex items-center gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                              <span>3 key phrase corrections logged</span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                              <span>Pronunciation tip + audio note sent</span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                              <span>Next week&apos;s speaking goal ready</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Step Progress Rail */}
              <div className="pt-5 border-t border-white/12 space-y-3">
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${((activeStep + 1) / 4) * 100}%` }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 260, damping: 28 }
                    }
                    className="h-full rounded-full cubicle-bar-cobalt"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-blue-200/70">
                  <span>Click any step or scroll</span>
                  <span>Step {activeStep + 1} of 4</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
