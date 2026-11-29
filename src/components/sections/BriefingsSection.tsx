"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import briefingImg from "@/assets/images/cubicle_journal_briefing_1795786174775.jpg";
import { EDITORIAL_BRIEFINGS, EditorialBriefing } from "@/lib/marketing-data";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollParallax,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

export default function BriefingsSection() {
  const [activeBriefing, setActiveBriefing] = useState<EditorialBriefing | null>(null);
  const featured = EDITORIAL_BRIEFINGS[0];
  const secondary = EDITORIAL_BRIEFINGS.slice(1);

  useEffect(() => {
    if (!activeBriefing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveBriefing(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeBriefing]);

  return (
    <section className="bg-white py-24 sm:py-32 px-6">
      <div className="max-w-[1220px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <FizensReveal y={24} blur={false}>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
              Coaching Notes
            </p>
          </FizensReveal>
          <MaskedTextReveal
            text="Read Briefings Written By Lead Instructors"
            className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1] mb-4"
          />
          <FizensReveal delay={0.12} y={32}>
            <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
              Practical playbooks from real 1-on-1 sessions—covering exam tactics, spoken reflexes, and executive pacing.
            </p>
          </FizensReveal>
        </div>

        {/* Fizens Featured Left + 3 Stacked Right Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Large Briefing */}
          <ScrollScaleReveal yOffset={96} xOffset={-36} minScale={0.86} rotateFrom={-2.8} rotateXFrom={12} className="lg:col-span-6 flex">
            <button
              type="button"
              onClick={() => setActiveBriefing(featured)}
              className="group w-full text-left rounded-[32px] bg-[#f3f7ff] hover:bg-[#ebf2ff] overflow-hidden flex flex-col justify-between transition-colors cursor-pointer"
            >
              <div className="relative h-64 sm:h-72 w-full overflow-hidden">
                <ScrollParallax offset={48} scaleFrom={1.22} scaleTo={1.0} className="w-full h-full">
                  <div className="relative w-full h-full">
                    <Image
                      src={briefingImg}
                      alt="Hardcover language notebook beside an espresso cup in sunlit cafe"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </ScrollParallax>
              </div>

              <div className="p-7 sm:p-9 space-y-4">
                <div className="flex items-center gap-2 text-xs text-[#52525b]">
                  <span className="font-semibold text-[#0040c1]">{featured.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featured.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featured.readTime}</span>
                </div>

                <h3 className="font-heading text-2xl font-medium text-[#171717] group-hover:text-[#0040c1] transition-colors leading-snug">
                  {featured.title}
                </h3>

                <p className="text-sm text-[#52525b] leading-relaxed">
                  {featured.excerpt}
                </p>

                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0040c1] pt-1">
                  <span>Read briefing</span>
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </button>
          </ScrollScaleReveal>

          {/* Right Column: 3 Stacked Secondary Briefings */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-5">
            {secondary.map((article, idx) => (
              <ScrollScaleReveal
                key={article.slug}
                yOffset={54 + idx * 24}
                xOffset={48}
                minScale={0.89}
                rotateFrom={idx % 2 === 0 ? 2.4 : -2.4}
                rotateXFrom={10}
                className="flex-1 flex"
              >
                <button
                  type="button"
                  onClick={() => setActiveBriefing(article)}
                  className="group w-full text-left rounded-[26px] bg-[#f7f9ff] hover:bg-[#eff4ff] p-6 sm:p-7 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#52525b]">
                      <span className="font-semibold text-[#0040c1]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white text-[#0040c1] flex items-center justify-center shrink-0 transition-transform group-hover:rotate-12">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>

                  <h3 className="font-heading text-lg sm:text-xl font-medium text-[#171717] group-hover:text-[#0040c1] transition-colors leading-snug">
                    {article.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#52525b] leading-relaxed">
                    {article.excerpt}
                  </p>
                </button>
              </ScrollScaleReveal>
            ))}
          </div>
        </div>
      </div>

      {/* Accessible Briefing Reader Modal */}
      <AnimatePresence>
        {activeBriefing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setActiveBriefing(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="briefing-dialog-title"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-[28px] bg-white border border-[#e5e7eb] p-7 sm:p-9 shadow-2xl space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-[#71717a]">
                    <span className="font-medium text-[#0040c1]">{activeBriefing.category}</span>
                    {" · "}
                    {activeBriefing.date}
                    {" · "}
                    {activeBriefing.readTime}
                  </p>
                  <h3
                    id="briefing-dialog-title"
                    className="font-heading text-2xl font-medium text-[#171717] leading-snug"
                  >
                    {activeBriefing.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveBriefing(null)}
                  aria-label="Close briefing"
                  className="p-2 rounded-full bg-[#f4f7fc] text-[#171717] hover:bg-[#eff4ff] cursor-pointer shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
                {activeBriefing.excerpt}
              </p>

              <div className="rounded-2xl bg-[#fafafa] border border-[#e5e7eb] p-5 space-y-3">
                <p className="text-xs font-medium uppercase tracking-[0.05em] text-[#0040c1]">
                  Key Coaching Takeaways
                </p>
                <ul className="space-y-2.5 text-sm text-[#171717]">
                  {activeBriefing.takeaways.map((point) => (
                    <li key={point} className="leading-relaxed">
                      • {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveBriefing(null)}
                  className="text-xs font-medium text-[#52525b] hover:text-[#171717] cursor-pointer"
                >
                  Close briefing
                </button>

                <Link
                  href="/signup?redirect=/dashboard/book"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0040c1] hover:bg-[#003399] text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  <span>Practice This Live</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
