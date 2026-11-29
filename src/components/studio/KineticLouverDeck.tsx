"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Calendar, MessageSquare, ShieldCheck } from "lucide-react";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

interface LouverStandard {
  id: string;
  index: string;
  shortTitle: string;
  headline: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  artifactTitle: string;
  artifactSub: string;
  icon: "audit" | "meet" | "whatsapp";
}

const STANDARDS: LouverStandard[] = [
  {
    id: "audit",
    index: "01",
    shortTitle: "Three-Stage Audit",
    headline: "Only the top 6% of live coaches pass our spoken fluency audit.",
    summary:
      "Being a native speaker is never enough on its own. Every tutor passes an accent clarity check, an unscripted mock dialogue, and a CEFR roadmap review before teaching a single Cubicle room.",
    metricLabel: "Acceptance Rate",
    metricValue: "6.0%",
    artifactTitle: "Stage 03 · Live Mock Room Audit",
    artifactSub: "Assessed on gentle recasting & 70%+ learner floor time",
    icon: "audit",
  },
  {
    id: "scheduling",
    index: "02",
    shortTitle: "10-Second Booking",
    headline: "Instant private Google Meet links with no back-and-forth emails.",
    summary:
      "Select an open slot in your exact local timezone (WAT, GMT, or EST) and receive your private Google Meet link and calendar invite immediately. Move any lesson free up to 24 hours before start.",
    metricLabel: "Booking Time",
    metricValue: "10 sec",
    artifactTitle: "meet.google.com/cub-studio",
    artifactSub: "Synced to Google Calendar · No extra apps needed",
    icon: "meet",
  },
  {
    id: "recap",
    index: "03",
    shortTitle: "WhatsApp Loop",
    headline: "Fluency reinforced in the days between your live sessions.",
    summary:
      "Within 60 minutes of ending class, your tutor drops a curated briefing straight to WhatsApp: exact phrase upgrades from your dialogue, pronunciation fixes, and one focused 3-minute voice prompt.",
    metricLabel: "Delivery SLA",
    metricValue: "< 60m",
    artifactTitle: "Recap · Swap “yo sabo” → “yo sé”",
    artifactSub: "Delivered directly to your WhatsApp after every class",
    icon: "whatsapp",
  },
];

export function KineticLouverDeck() {
  const [activeId, setActiveId] = useState(STANDARDS[0].id);

  const renderIcon = (kind: LouverStandard["icon"]) => {
    if (kind === "audit") return <ShieldCheck size={17} />;
    if (kind === "meet") return <Calendar size={17} />;
    return <MessageSquare size={17} />;
  };

  return (
    <div
      role="tablist"
      aria-label="Cubicle studio standards"
      className="flex flex-col lg:flex-row gap-4 lg:h-[430px]"
    >
      {STANDARDS.map((item) => {
        const isActive = item.id === activeId;
        return (
          <motion.div
            key={item.id}
            layout
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={() => setActiveId(item.id)}
            className={`relative rounded-[32px] overflow-hidden cursor-pointer transition-colors ${
              isActive
                ? "lg:flex-[3.4] bg-[#060f26] text-white shadow-[0_28px_72px_rgba(6,15,38,0.22)]"
                : "lg:flex-[1] bg-[#f3f7ff] hover:bg-[#e8f0ff] text-[#171717]"
            }`}
          >
            {isActive ? (
              <CubicleSpatialSurface
                tone="midnight"
                apertureRadius={280}
                className="h-full w-full p-7 sm:p-9 lg:p-10"
              >
                <div className="h-full flex flex-col justify-between gap-7">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-[#7aa8ff]">
                      {item.index} · {item.shortTitle}
                    </span>
                    <div className="text-right">
                      <span className="font-mono text-xs text-blue-200/70 block">
                        {item.metricLabel}
                      </span>
                      <span className="font-heading text-xl font-semibold text-white tabular-nums">
                        {item.metricValue}
                      </span>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-3 max-w-xl"
                    >
                      <h3 className="font-heading text-2xl sm:text-3xl font-medium text-white leading-[1.14] tracking-[-0.025em]">
                        {item.headline}
                      </h3>
                      <p className="text-sm sm:text-[15px] text-blue-100/78 leading-relaxed">
                        {item.summary}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Crisp Mini Studio Artifact */}
                  <div className="rounded-[22px] bg-white/[0.07] border border-white/12 p-4 sm:p-5 flex items-center justify-between gap-4 backdrop-blur-sm">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-[#0040c1] text-white flex items-center justify-center shrink-0">
                        {renderIcon(item.icon)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-white truncate">
                          {item.artifactTitle}
                        </p>
                        <p className="text-[11px] text-blue-200/70 truncate">
                          {item.artifactSub}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-[#8cb4ff] shrink-0" />
                  </div>
                </div>
              </CubicleSpatialSurface>
            ) : (
              <button
                type="button"
                role="tab"
                aria-selected={false}
                onClick={() => setActiveId(item.id)}
                className="w-full h-full p-6 sm:p-7 flex lg:flex-col items-center lg:items-start justify-between text-left gap-4 cursor-pointer"
              >
                <div className="flex lg:flex-col items-center lg:items-start gap-3">
                  <span className="font-heading text-3xl sm:text-4xl font-semibold text-[#0040c1] tabular-nums tracking-[-0.04em]">
                    {item.index}
                  </span>
                  <span className="font-heading text-base sm:text-lg font-medium text-[#171717]">
                    {item.shortTitle}
                  </span>
                </div>

                <div className="flex items-center lg:w-full justify-between gap-3">
                  <span className="hidden sm:inline font-mono text-xs text-[#71717a] tabular-nums">
                    {item.metricValue}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-white text-[#0040c1] flex items-center justify-center shadow-[0_6px_16px_rgba(0,64,193,0.08)] shrink-0">
                    <ArrowUpRight size={15} />
                  </span>
                </div>
              </button>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
