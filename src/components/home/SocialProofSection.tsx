"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  TESTIMONIALS_ROW_ONE,
  TESTIMONIALS_ROW_TWO,
  TestimonialItem,
} from "@/lib/marketing-data";
import { CUBICLE_EASE } from "@/components/home/HomePrimitives";

const FEATURED_STORIES = TESTIMONIALS_ROW_ONE.slice(0, 3);
const TICKER_ITEMS = [...TESTIMONIALS_ROW_ONE, ...TESTIMONIALS_ROW_TWO];

function QuoteCard({ item }: { item: TestimonialItem }) {
  return (
    <article className="w-[316px] sm:w-[364px] shrink-0 rounded-[22px] bg-white border border-[#e6e0d5] p-6 flex flex-col justify-between gap-5 shadow-[0_10px_28px_-20px_rgba(11,18,36,0.14)]">
      <p className="text-[14.5px] text-[#1e2638] leading-[1.6]">
        &ldquo;{item.quote}&rdquo;
      </p>
      <div className="flex items-end justify-between gap-3 pt-3.5 border-t border-[#efeae0]">
        <div>
          <p className="font-heading text-sm font-semibold text-[#0b1224]">
            {item.name}
          </p>
          <p className="text-xs text-[#5d6474] mt-0.5">
            {item.role} · {item.city}
          </p>
        </div>
        <span className="text-[11px] font-mono font-semibold text-[#0038d6] shrink-0">
          {item.track.split(" ")[0]}
        </span>
      </div>
    </article>
  );
}

export default function SocialProofSection() {
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const activeStory = FEATURED_STORIES[featuredIdx];
  const tickerLoop = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <section
      aria-label="Learner testimonials"
      className="bg-[#fcfaf7] py-20 sm:py-28 overflow-x-clip"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top Heading Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#e5dfd3]">
          <h2 className="font-heading text-[2rem] sm:text-[2.85rem] font-medium text-[#0b1224] leading-[1.08] tracking-[-0.03em] max-w-2xl text-balance">
            Trusted by professionals preparing for real rooms.
          </h2>
          <p className="text-sm text-[#4a5264] max-w-xs leading-relaxed">
            Lagos · London · Berlin · Madrid · Toronto
          </p>
        </div>

        {/* Featured Student Story Pull-Quote Spotlight */}
        <div className="py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-8 min-h-[150px] sm:min-h-[140px]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.blockquote
                key={activeStory.name}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: CUBICLE_EASE }}
                className="font-heading text-[1.5rem] sm:text-[2rem] lg:text-[2.3rem] font-medium text-[#0b1224] leading-[1.2] tracking-[-0.025em] text-balance"
              >
                &ldquo;{activeStory.quote}&rdquo;
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between gap-6 lg:border-l lg:border-[#e5dfd3] lg:pl-10">
            <div className="space-y-1">
              <p className="font-heading text-base font-semibold text-[#0b1224]">
                {activeStory.name}
              </p>
              <p className="text-sm text-[#4a5264]">
                {activeStory.role} · {activeStory.city}
              </p>
              <p className="font-mono text-xs font-semibold text-[#0038d6] pt-1">
                {activeStory.track}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Featured student stories"
              className="inline-flex flex-wrap items-center gap-1.5"
            >
              {FEATURED_STORIES.map((story, idx) => {
                const isActive = idx === featuredIdx;
                return (
                  <button
                    key={story.name}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFeaturedIdx(idx)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "text-white"
                        : "text-[#4a5264] bg-[#efeae0] hover:text-[#0b1224]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="featured-story-pill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full cubicle-surface-cobalt"
                      />
                    )}
                    <span className="relative z-10">
                      {story.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Single Calm Horizontal Ticker */}
      <div className="fizens-marquee-wrapper pt-2">
        <div
          className="fizens-marquee-left gap-5 pr-5"
          style={{ animationDuration: "54s" }}
        >
          {tickerLoop.map((item, idx) => (
            <QuoteCard key={`t-${idx}-${item.name}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
