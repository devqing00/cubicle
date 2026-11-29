"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Minus, Plus, Search, X } from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import {
  FizensReveal,
  MaskedTextReveal,
  FizensPillButton,
} from "@/components/motion/FizensPrimitives";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import {
  EXTENDED_FAQS,
  filterFaqs,
  searchFaqs,
  type FAQCategory,
} from "@/lib/marketing-data";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

const categories: { id: FAQCategory; label: string }[] = [
  { id: "all", label: "All Answers" },
  { id: "booking", label: "Booking & Trials" },
  { id: "payments", label: "Payments & Packs" },
  { id: "sessions", label: "Live Sessions" },
  { id: "policy", label: "Rescheduling" },
];

const platformNumber = (
  process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP_NUMBER || "2348000000000"
).replace(/[^0-9]/g, "");

export default function FAQPage() {
  useSmoothScroll();
  const [activeCategory, setActiveCategory] = useState<FAQCategory>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(EXTENDED_FAQS[0].id);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const visibleFaqs = searchFaqs(EXTENDED_FAQS, activeCategory, query);

  return (
    <div className="min-h-screen bg-white text-[#171717] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Editorial Hero Header */}
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-12 sm:pb-16 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[1220px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-5">
              <FizensReveal y={18} blur={false}>
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                  Knowledge Index
                </p>
              </FizensReveal>

              <MaskedTextReveal
                as="h1"
                text="Straight answers before your first room."
                className="font-heading text-4xl sm:text-5xl lg:text-[58px] font-medium text-[#171717] leading-[1.06] tracking-[-0.035em]"
              />
            </div>

            <FizensReveal delay={0.14} y={18} className="max-w-sm">
              <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
                Everything about complimentary diagnostics, Paystack billing, private Google Meet rooms, and 24-hour flexible shifts.
              </p>
            </FizensReveal>
          </div>
        </section>

        {/* Unusual Split-Pane Architectural Knowledge Studio */}
        <section className="bg-white py-8 sm:py-12 pb-24 px-6">
          <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Sticky Command Desk */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              {/* Command-Palette Style Search */}
              <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-[#f3f7ff] border border-[#dbe6fb] focus-within:bg-white focus-within:border-[#0040c1] focus-within:shadow-[0_0_0_4px_rgba(0,64,193,0.12)] transition-all">
                <Search size={16} className="text-[#0040c1] shrink-0" />
                <input
                  ref={searchInputRef}
                  id="faq-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Paystack, trials, WhatsApp..."
                  aria-label="Search frequently asked questions"
                  className="flex-1 min-w-0 bg-transparent text-sm text-[#171717] placeholder:text-[#71717a] outline-none focus:outline-none focus-visible:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search query"
                    className="w-7 h-7 rounded-full bg-white hover:bg-[#dbe6fb] text-[#0040c1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="hidden sm:inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-white border border-[#dbe6fb] font-mono text-[10px] text-[#71717a]"
                  >
                    /
                  </kbd>
                )}
              </div>

              {/* Architectural Category Index */}
              <div
                role="tablist"
                aria-label="Filter questions by category"
                className="rounded-[28px] bg-[#f8faff] p-3 space-y-1"
              >
                {categories.map((cat) => {
                  const active = activeCategory === cat.id;
                  const count = filterFaqs(EXTENDED_FAQS, cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`relative w-full px-4 py-3.5 rounded-[18px] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        active
                          ? "text-white"
                          : "text-[#52525b] hover:text-[#171717] hover:bg-white/70"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="faq-category-rail"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-[18px] bg-[#0040c1]"
                        />
                      )}
                      <span className="relative z-10 text-sm font-medium">
                        {cat.label}
                      </span>
                      <span
                        className={`relative z-10 font-mono text-xs tabular-nums ${
                          active ? "text-blue-100" : "text-[#94a3b8]"
                        }`}
                      >
                        {String(count).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Midnight-Cobalt Spatial Concierge Card */}
              <CubicleSpatialSurface
                tone="midnight"
                apertureRadius={240}
                className="rounded-[28px] bg-[#060f26] text-white p-7 space-y-5 shadow-[0_22px_56px_rgba(6,15,38,0.2)]"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7aa8ff]">
                    Direct Coaching Desk
                  </p>
                  <h2 className="font-heading text-xl font-medium text-white leading-snug">
                    Need help with DELE/TEF timelines or team plans?
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100/72 leading-relaxed">
                    Our desk responds within 15 minutes during studio hours.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <FizensPillButton
                    href="/contact"
                    label="Write to Desk"
                    variant="white"
                  />
                  <a
                    href={`https://wa.me/${platformNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white/10 hover:bg-white/18 text-white text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </CubicleSpatialSurface>
            </aside>

            {/* Right Hairline Numbered Dossier Accordion */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between text-xs text-[#71717a] pb-3 border-b border-[#e5ecf8]">
                <span className="font-mono tabular-nums">
                  {String(visibleFaqs.length).padStart(2, "0")} /{" "}
                  {String(EXTENDED_FAQS.length).padStart(2, "0")} ENTRIES SHOWN
                </span>
                {(query || activeCategory !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveCategory("all");
                    }}
                    className="text-[#0040c1] font-medium hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>

              {visibleFaqs.length === 0 ? (
                <div className="rounded-[28px] bg-[#f7f9ff] p-10 text-center space-y-4">
                  <p className="font-heading text-xl font-medium text-[#171717]">
                    No answers matched “{query}”
                  </p>
                  <p className="text-sm text-[#52525b] max-w-md mx-auto">
                    Try another keyword or reach out directly—we typically respond within fifteen minutes.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setActiveCategory("all");
                      }}
                      className="px-5 py-2.5 rounded-full bg-white text-[#0040c1] text-xs font-medium shadow-sm hover:bg-[#eff4ff] transition-colors cursor-pointer"
                    >
                      Show all entries
                    </button>
                    <Link
                      href="/contact"
                      className="px-5 py-2.5 rounded-full bg-[#0040c1] text-white text-xs font-medium hover:bg-[#003399] transition-colors"
                    >
                      Ask Support Desk
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-[#e5ecf8]">
                  {visibleFaqs.map((faq, idx) => {
                    const isOpen = openId === faq.id;
                    return (
                      <div key={faq.id} className="py-2">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenId(isOpen ? null : faq.id)}
                          className={`w-full py-5 px-4 sm:px-5 rounded-[22px] text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                            isOpen ? "bg-[#f3f7ff]" : "hover:bg-[#f8faff]"
                          }`}
                        >
                          <div className="flex items-start gap-4 sm:gap-5 min-w-0">
                            <span
                              className={`font-mono text-xs tabular-nums pt-1 shrink-0 transition-colors ${
                                isOpen ? "text-[#0040c1] font-semibold" : "text-[#94a3b8]"
                              }`}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <div className="space-y-1">
                              <span className="font-heading text-base sm:text-lg font-medium text-[#171717] block leading-snug">
                                {faq.question}
                              </span>
                              <span className="text-[11px] font-mono text-[#71717a] capitalize">
                                {faq.category}
                              </span>
                            </div>
                          </div>

                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 320,
                              damping: 22,
                            }}
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors mt-0.5 ${
                              isOpen
                                ? "bg-[#0040c1] text-white"
                                : "bg-white text-[#0040c1] shadow-[0_4px_12px_rgba(0,64,193,0.08)]"
                            }`}
                          >
                            {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                          </motion.span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: "auto" }}
                              exit={{ height: 0 }}
                              transition={{
                                duration: 0.28,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="overflow-hidden"
                            >
                              <div className="pl-12 sm:pl-16 pr-6 pb-6 pt-3 text-sm sm:text-[15px] text-[#3f3f46] leading-relaxed">
                                {faq.answer}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
