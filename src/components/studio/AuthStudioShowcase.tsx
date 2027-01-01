"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import dialogueImg from "@/assets/images/cubicle_dialogue_session_1795786174920.jpg";
import editorialDeskImg from "@/assets/images/cubicle_editorial_desk_1795786172888.jpg";
import journalImg from "@/assets/images/cubicle_journal_briefing_1795786174775.jpg";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

const STORIES = [
  {
    index: "01",
    room: "meet.google.com/cub-fra",
    level: "A2 → CLB 7",
    quote:
      "“Six weeks of live dialogue got me from hesitant phrases to passing TEF Canada CLB 7 on my first sitting.”",
    author: "Tunde Adeyemi · Product Lead, Lagos · French TEF Track",
    image: dialogueImg,
    alt: "Live 1-on-1 French language coaching dialogue on Google Meet",
  },
  {
    index: "02",
    room: "meet.google.com/cub-deu",
    level: "A1 → Goethe B2",
    quote:
      "“German cases finally clicked once we drilled them aloud in real scenarios instead of filling out passive worksheets.”",
    author: "Chidi Okafor · Systems Architect, Berlin · German Goethe Track",
    image: editorialDeskImg,
    alt: "Quiet private studio desk prepared for a live German session",
  },
  {
    index: "03",
    room: "meet.google.com/cub-eng",
    level: "B2 → Executive C1",
    quote:
      "“No mindless streak games. Just sixty sharp minutes with a tutor who fixed my boardroom cadence in week two.”",
    author: "Elena Navarro · Strategy Consultant, Madrid · Business English",
    image: journalImg,
    alt: "Structured executive language coaching briefing materials",
  },
];

export function AuthStudioShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const story = STORIES[activeIdx];

  return (
    <CubicleSpatialSurface
      tone="midnight"
      apertureRadius={320}
      className="hidden lg:flex lg:col-span-5 cubicle-sidebar-midnight min-h-screen"
    >
      <div className="h-full flex flex-col justify-between p-10 xl:p-12 relative">
        {/* Ambient corner cobalt bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 68% 58% at 18% 12%, rgba(0, 64, 193, 0.45) 0%, rgba(0, 64, 193, 0) 72%), radial-gradient(ellipse 60% 52% at 88% 88%, rgba(41, 112, 255, 0.25) 0%, rgba(41, 112, 255, 0) 70%)",
          }}
        />

        {/* Top Wordmark */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 group"
            aria-label="Return to Cubicle home"
          >
            <Image
              src="/images/cubicle-logo.png"
              alt="Cubicle"
              width={28}
              height={28}
              unoptimized
              style={{ width: "28px", height: "28px" }}
              className="object-contain block"
            />
            <span className="font-heading text-xl leading-none font-semibold tracking-[-0.02em] text-white">
              Cubicle
            </span>
          </Link>

          <span className="font-mono text-[11px] text-blue-200/65 tabular-nums">
            {story.index} / 03
          </span>
        </div>

        {/* Center Interactive Editorial Story Window */}
        <div className="relative z-10 space-y-6 my-auto py-8">
          <div className="relative h-60 w-full rounded-[28px] overflow-hidden border border-white/10 shadow-[0_24px_56px_rgba(3,12,38,0.45)] bg-[#0b1a40]">
            <AnimatePresence mode="wait">
              <motion.div
                key={story.index}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={story.image}
                  alt={story.alt}
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  sizes="42vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060f26]/85 via-transparent to-transparent" />
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-blue-100/95 z-10">
              <span className="font-mono text-[11px]">{story.room}</span>
              <span className="font-mono text-[11px] text-[#8cb4ff]">
                {story.level}
              </span>
            </div>
          </div>

          <div className="min-h-[126px]">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={story.index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3"
              >
                <p className="font-heading text-xl xl:text-[22px] font-medium text-white leading-snug tracking-[-0.02em]">
                  {story.quote}
                </p>
                <footer className="text-xs text-blue-200/75">
                  {story.author}
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          {/* Tactile Story Switcher Ticks */}
          <div
            role="tablist"
            aria-label="Learner stories"
            className="flex items-center gap-2 pt-1"
          >
            {STORIES.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.index}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIdx(idx)}
                  className={`relative px-3.5 py-1.5 rounded-full font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "text-[#060f26] font-semibold"
                      : "text-blue-200/65 hover:text-white bg-white/[0.06]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-story-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white"
                    />
                  )}
                  <span className="relative z-10">{item.index}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Quiet Guarantee Rail */}
        <div className="relative z-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-blue-100/60">
          <span>Free 30-min Trial</span>
          <span aria-hidden="true">·</span>
          <span>WhatsApp Recaps</span>
          <span aria-hidden="true">·</span>
          <span>Pay per Lesson</span>
        </div>
      </div>
    </CubicleSpatialSurface>
  );
}
