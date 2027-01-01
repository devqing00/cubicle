"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
} from "@/components/ui/CubicleIcons";
import { LANGUAGE_PRESETS, LanguageId } from "@/lib/marketing-data";
import {
  CUBICLE_EASE,
  EditorialWordReveal,
  MagneticCta,
} from "@/components/home/HomePrimitives";

const TRACK_IMAGES: Record<LanguageId, string> = {
  es: "/images/home/track-spanish.jpg",
  fr: "/images/home/track-french.jpg",
  de: "/images/home/track-german.jpg",
  en: "/images/home/track-english.jpg",
};

export default function InstructorStorySection() {
  const [openTrack, setOpenTrack] = useState<LanguageId>("es");
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="story"
      className="bg-[#f5f1e8] py-24 sm:py-32 lg:py-36 overflow-x-clip scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Scroll-Scrubbed Editorial Manifesto */}
        <div className="max-w-4xl">
          <EditorialWordReveal
            text="Apps train your thumb to tap translations. Real fluency happens when a dedicated tutor listens, fixes your phrasing live, and gets you speaking from minute one."
            highlightWords={["dedicated", "tutor", "speaking"]}
            className="font-heading text-[2rem] sm:text-[2.75rem] lg:text-[3.35rem] font-medium text-[#0b1224] leading-[1.14] tracking-[-0.03em]"
          />
        </div>

        {/* Asymmetric Instructor Dossier (Sticky) + 4-Track Editorial Showcase */}
        <div className="mt-16 sm:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Instructor Introduction */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 self-start space-y-7">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-[#dfd8ca]">
                <Image
                  src="/images/home/coach-webcam.jpg"
                  alt="Adaora, Lead Language Coach at Cubicle"
                  fill
                  sizes="64px"
                  className="object-cover object-[50%_26%]"
                />
              </div>
              <div>
                <h2 className="font-heading text-xl font-semibold text-[#0b1224] leading-tight">
                  One tutor. Your pace.
                </h2>
                <p className="text-sm text-[#4a5264] mt-0.5">
                  Led by Adaora &amp; vetted 1-on-1 coaches
                </p>
              </div>
            </div>

            <p className="text-[15.5px] sm:text-[16px] text-[#3a4256] leading-[1.65] max-w-[44ch]">
              No rotating classrooms or awkward group silence. Your first 30
              minutes are a relaxed conversation to map your level and build a
              simple weekly plan tailored to your exam, work, or move abroad.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                "Speaking baseline in your first 30 minutes (₦0)",
                "Custom CEFR roadmap from A1 through C1",
                "Same coach each week so nothing gets repeated",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-[#1e2638]"
                >
                  <span className="w-5 h-5 rounded-full cubicle-pill-ice flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <MagneticCta>
                <Link
                  href="/signup?redirect=/dashboard/book"
                  className="group cubicle-btn-dark inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-medium whitespace-nowrap"
                >
                  <span>Meet Your Tutor Free</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </MagneticCta>
            </div>
          </div>

          {/* Right 4-Track Editorial Hairline Accordion */}
          <div className="lg:col-span-7 border-t border-[#d8d1c2]">
            {LANGUAGE_PRESETS.map((track, idx) => {
              const isOpen = openTrack === track.id;
              return (
                <div
                  key={track.id}
                  className="border-b border-[#d8d1c2]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenTrack(track.id)}
                    className="w-full py-6 sm:py-7 text-left flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span className="font-mono text-xs text-[#696f7d] tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span
                          className={`font-heading text-2xl sm:text-3xl font-medium tracking-[-0.025em] transition-colors ${
                            isOpen
                              ? "text-[#0038d6]"
                              : "text-[#0b1224] group-hover:text-[#0038d6]"
                          }`}
                        >
                          {track.trackName}
                        </span>
                        <span className="ml-3 font-mono text-xs text-[#5d6474] hidden sm:inline tabular-nums">
                          {track.levelRange}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "cubicle-surface-cobalt"
                          : "cubicle-surface-glass text-[#0b1224]"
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
                        key={`${track.id}-panel`}
                        initial={
                          prefersReduced
                            ? { height: "auto", opacity: 1 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          prefersReduced
                            ? { height: 0, opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={{ duration: 0.32, ease: CUBICLE_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pb-8 pt-1 pl-0 sm:pl-10 space-y-6">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                            <div className="sm:col-span-5 relative aspect-[4/3] rounded-[20px] overflow-hidden bg-[#ded7c8]">
                              <Image
                                src={TRACK_IMAGES[track.id]}
                                alt={`${track.trackName} live coaching`}
                                fill
                                sizes="(max-width: 640px) 100vw, 240px"
                                className="object-cover object-center"
                              />
                            </div>
                            <div className="sm:col-span-7 space-y-3">
                              <p className="font-heading text-lg font-medium text-[#0b1224] leading-snug">
                                {track.headline}
                              </p>
                              <p className="text-sm text-[#434b5e] leading-relaxed">
                                {track.summary}
                              </p>
                            </div>
                          </div>

                          {/* Real Live Correction Example (Flat warm surface, zero nested cards) */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 px-5 rounded-[18px] bg-[#ebe5d8]/70">
                            <div>
                              <span className="block text-[11px] font-medium text-[#8f2d3c] mb-1">
                                Common slip
                              </span>
                              <p className="text-sm text-[#434b5e] line-through decoration-[#8f2d3c]/50">
                                {track.pitfallWrong}
                              </p>
                            </div>
                            <div>
                              <span className="block text-[11px] font-medium text-[#0038d6] mb-1">
                                Say instead
                              </span>
                              <p className="text-sm font-semibold text-[#0b1224]">
                                {track.pitfallRight}
                              </p>
                            </div>
                          </div>

                          {/* 12-Week Speaking Milestones */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                            {track.milestones.map((m) => (
                              <div key={m.timeline} className="space-y-1">
                                <span className="font-mono text-[11px] font-semibold text-[#0038d6]">
                                  {m.timeline}
                                </span>
                                <p className="text-xs text-[#3a4256] leading-relaxed">
                                  {m.target}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
