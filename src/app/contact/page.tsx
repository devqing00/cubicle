"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe2,
  Mail,
  MessageSquare,
} from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
  RollingText,
} from "@/components/motion/FizensPrimitives";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { validateQuickStartEmail } from "@/lib/marketing-data";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import journalImg from "@/assets/images/cubicle_journal_briefing_1795786174775.jpg";

const platformNumber = (
  process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP_NUMBER || "2348000000000"
).replace(/[^0-9]/g, "");

const inquiryTopics = [
  {
    id: "Free Trial",
    desk: "Onboarding Team",
    sla: "Under 15 mins",
    placeholder:
      "Share your target language (Spanish, French, German, or English) and ideal weekday/weekend time window...",
  },
  {
    id: "Exam Prep",
    desk: "DELE / TEF / Goethe Desk",
    sla: "Under 20 mins",
    placeholder:
      "Tell us your exam target (e.g., TEF Canada CLB 7, DELE B2, Goethe B1) and your planned test date...",
  },
  {
    id: "Corporate Teams",
    desk: "Executive Accounts",
    sla: "Same business day",
    placeholder:
      "Let us know your team size, target languages, and whether you prefer weekly 60m or 90m coaching blocks...",
  },
  {
    id: "Scheduling",
    desk: "Student Operations",
    sla: "Under 15 mins",
    placeholder:
      "Include your booking reference or preferred timezone shift so our operations desk can adjust your room...",
  },
] as const;

type TopicId = (typeof inquiryTopics)[number]["id"];

interface DeskClocks {
  wat: string;
  gmt: string;
  est: string;
}

function readDeskClocks(): DeskClocks {
  const now = new Date();
  const fmt = (tz: string) =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: tz,
    }).format(now);
  return {
    wat: fmt("Africa/Lagos"),
    gmt: fmt("Europe/London"),
    est: fmt("America/New_York"),
  };
}

export default function ContactPage() {
  useSmoothScroll();
  const [topicId, setTopicId] = useState<TopicId>("Free Trial");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    email: string;
    topic: string;
  } | null>(null);
  const [clocks, setClocks] = useState<DeskClocks | null>(null);

  useEffect(() => {
    const sync = () => setClocks(readDeskClocks());
    sync();
    const timer = window.setInterval(sync, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const activeTopic =
    inquiryTopics.find((t) => t.id === topicId) || inquiryTopics[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrorText("Please enter your name so we know how to address you.");
      return;
    }
    const emailCheck = validateQuickStartEmail(form.email);
    if (!emailCheck.valid) {
      setErrorText(emailCheck.error);
      return;
    }
    if (form.message.trim().length < 10) {
      setErrorText(
        "Please include a short note (at least 10 characters) about your goal."
      );
      return;
    }

    setErrorText(null);
    setSubmitting(true);
    setTimeout(() => {
      setSubmittedRecord({
        name: form.name.trim(),
        email: emailCheck.normalized,
        topic: topicId,
      });
      setForm({ name: "", email: "", message: "" });
      setSubmitting(false);
    }, 450);
  };

  return (
    <div className="min-h-screen bg-white text-[#171717] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Hero Band + Live Global Desk Timepiece Ribbon */}
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-12 sm:pb-16 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[1160px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-5">
              <FizensReveal y={18} blur={false}>
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                  Student &amp; Executive Desk
                </p>
              </FizensReveal>

              <MaskedTextReveal
                as="h1"
                text="Let’s plan your fluency roadmap."
                className="font-heading text-4xl sm:text-5xl lg:text-[60px] font-medium text-[#171717] leading-[1.06] tracking-[-0.035em]"
              />

              <FizensReveal delay={0.14} y={18}>
                <p className="text-base sm:text-lg text-[#52525b] leading-relaxed">
                  Questions about private exam preparation, corporate team coaching, or live scheduling? Route your note below or message our desk directly on WhatsApp.
                </p>
              </FizensReveal>
            </div>

            {/* Quiet Global Studio Timepieces */}
            <FizensReveal
              delay={0.2}
              y={16}
              className="rounded-[24px] bg-[#f3f7ff] p-4 sm:p-5 flex items-center gap-5 sm:gap-6 shrink-0"
            >
              {(
                [
                  { zone: "Lagos · WAT", time: clocks?.wat ?? "--:--" },
                  { zone: "London · GMT", time: clocks?.gmt ?? "--:--" },
                  { zone: "New York · EST", time: clocks?.est ?? "--:--" },
                ] as const
              ).map((item, idx) => (
                <React.Fragment key={item.zone}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-7 w-px bg-[#dbe6fb]"
                    />
                  )}
                  <div>
                    <p className="text-[10px] font-mono text-[#71717a] uppercase tracking-[0.05em]">
                      {item.zone}
                    </p>
                    <p className="font-mono text-base sm:text-lg font-semibold text-[#171717] tabular-nums mt-0.5">
                      {item.time}
                    </p>
                  </div>
                </React.Fragment>
              ))}
            </FizensReveal>
          </div>
        </section>

        {/* Main 12-Column Split */}
        <section className="bg-white py-10 sm:py-14 px-6 pb-24">
          <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Luminous Ice-Blue Inquiry Studio */}
            <ScrollScaleReveal
              yOffset={42}
              minScale={0.95}
              className="lg:col-span-7 flex"
            >
              <div className="w-full rounded-[32px] bg-[#f3f7ff] p-7 sm:p-10 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  {submittedRecord ? (
                    <motion.div
                      key="submitted"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      className="my-auto py-8 text-center space-y-5"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-[#0040c1] text-white flex items-center justify-center mx-auto shadow-[0_12px_28px_rgba(0,64,193,0.24)]">
                        <CheckCircle2 size={26} />
                      </div>
                      <div className="space-y-2 max-w-md mx-auto">
                        <h2 className="font-heading text-2xl sm:text-3xl font-medium text-[#171717]">
                          Message received, {submittedRecord.name}.
                        </h2>
                        <p className="text-sm text-[#52525b] leading-relaxed">
                          Our coaching desk has logged your{" "}
                          <strong className="font-medium text-[#171717]">
                            {submittedRecord.topic}
                          </strong>{" "}
                          note and will reply to{" "}
                          <strong className="font-medium text-[#171717]">
                            {submittedRecord.email}
                          </strong>{" "}
                          shortly.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSubmittedRecord(null)}
                        className="px-6 py-3 rounded-full bg-white hover:bg-[#eff4ff] text-[#0040c1] text-xs font-medium shadow-sm transition-colors cursor-pointer"
                      >
                        Send another inquiry
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="space-y-3">
                        <h2 className="font-heading text-2xl font-medium text-[#171717]">
                          Send an Inquiry
                        </h2>

                        {/* Interactive Topic Router */}
                        <div
                          role="tablist"
                          aria-label="Inquiry topic"
                          className="flex flex-wrap gap-2"
                        >
                          {inquiryTopics.map((item) => {
                            const active = topicId === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setTopicId(item.id)}
                                className={`relative px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? "text-white"
                                    : "bg-white text-[#52525b] hover:text-[#171717]"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="contact-topic-pill"
                                    transition={{
                                      type: "spring",
                                      stiffness: 420,
                                      damping: 32,
                                    }}
                                    className="absolute inset-0 rounded-full bg-[#0040c1]"
                                  />
                                )}
                                <span className="relative z-10">{item.id}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="contact-name"
                              className="block text-xs font-medium text-[#52525b] mb-2"
                            >
                              Your Name
                            </label>
                            <input
                              id="contact-name"
                              type="text"
                              required
                              value={form.name}
                              onChange={(e) => {
                                setForm({ ...form, name: e.target.value });
                                if (errorText) setErrorText(null);
                              }}
                              placeholder="Alex Morgan"
                              className="w-full px-4 py-3.5 rounded-2xl border border-[#dbe6fb] bg-white text-sm text-[#171717] placeholder:text-[#a1a1aa] outline-none focus:outline-none focus-visible:outline-none focus:border-[#0040c1] focus:ring-4 focus:ring-[#0040c1]/10 transition-all"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="contact-email"
                              className="block text-xs font-medium text-[#52525b] mb-2"
                            >
                              Email Address
                            </label>
                            <input
                              id="contact-email"
                              type="email"
                              required
                              value={form.email}
                              onChange={(e) => {
                                setForm({ ...form, email: e.target.value });
                                if (errorText) setErrorText(null);
                              }}
                              placeholder="you@example.com"
                              className="w-full px-4 py-3.5 rounded-2xl border border-[#dbe6fb] bg-white text-sm text-[#171717] placeholder:text-[#a1a1aa] outline-none focus:outline-none focus-visible:outline-none focus:border-[#0040c1] focus:ring-4 focus:ring-[#0040c1]/10 transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-message"
                            className="block text-xs font-medium text-[#52525b] mb-2"
                          >
                            How can we help?
                          </label>
                          <textarea
                            id="contact-message"
                            rows={5}
                            required
                            value={form.message}
                            onChange={(e) => {
                              setForm({ ...form, message: e.target.value });
                              if (errorText) setErrorText(null);
                            }}
                            placeholder={activeTopic.placeholder}
                            className="w-full px-4 py-3.5 rounded-2xl border border-[#dbe6fb] bg-white text-sm text-[#171717] placeholder:text-[#a1a1aa] outline-none focus:outline-none focus-visible:outline-none focus:border-[#0040c1] focus:ring-4 focus:ring-[#0040c1]/10 transition-all resize-none"
                          />
                        </div>

                        {errorText && (
                          <p
                            role="alert"
                            className="text-xs font-medium text-rose-600 px-1"
                          >
                            {errorText}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={submitting}
                          className="group w-full py-4 px-7 rounded-full bg-[#0040c1] hover:bg-[#003399] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 shadow-[0_14px_30px_rgba(0,64,193,0.22)]"
                        >
                          <RollingText
                            text={submitting ? "Sending Inquiry..." : "Submit Inquiry"}
                          />
                          <ArrowUpRight
                            size={16}
                            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </ScrollScaleReveal>

            {/* Right: Live Routing Dispatch Card + Editorial Studio Brief */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <ScrollScaleReveal yOffset={42} minScale={0.95} delay={0.08}>
                <CubicleSpatialSurface
                  tone="midnight"
                  enableTilt
                  apertureRadius={260}
                  className="rounded-[32px] bg-[#060f26] text-white p-7 sm:p-8 shadow-[0_24px_60px_rgba(6,15,38,0.2)]"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7aa8ff]">
                        Message Summary
                      </span>
                      <span className="font-mono text-[11px] text-blue-200/75">
                        {activeTopic.sla}
                      </span>
                    </div>

                    {/* Preview */}
                    <div className="rounded-[22px] bg-white/[0.06] border border-white/10 p-5 space-y-3.5">
                      <div className="flex items-center justify-between text-xs border-b border-dashed border-white/15 pb-3">
                        <span className="text-blue-200/65">Team</span>
                        <span
                          data-testid="contact-dispatch-desk"
                          className="font-medium text-white"
                        >
                          {activeTopic.desk}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-b border-dashed border-white/15 pb-3">
                        <span className="text-blue-200/65">Topic</span>
                        <span className="font-mono text-[#8cb4ff]">{topicId}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-blue-200/65">Sender</span>
                        <span className="font-medium text-white truncate max-w-[190px]">
                          {form.name.trim() || "Waiting for name…"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#0040c1] text-white flex items-center justify-center shrink-0">
                          <MessageSquare size={17} />
                        </span>
                        <div>
                          <h3 className="font-heading text-base font-medium text-white">
                            Prefer instant chat?
                          </h3>
                          <p className="text-xs text-blue-200/70">
                            Message our WhatsApp desk directly
                          </p>
                        </div>
                      </div>

                      <a
                        href={`https://wa.me/${platformNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-full bg-white hover:bg-[#eff4ff] text-[#0040c1] text-sm font-medium transition-colors"
                      >
                        <RollingText text="Chat on WhatsApp" />
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>
                </CubicleSpatialSurface>
              </ScrollScaleReveal>

              <ScrollScaleReveal
                yOffset={42}
                minScale={0.95}
                delay={0.14}
                className="flex-1 flex"
              >
                <div className="w-full rounded-[32px] bg-[#f3f7ff] overflow-hidden flex flex-col justify-between">
                  <div className="relative h-44 w-full">
                    <Image
                      src={journalImg}
                      alt="Cubicle language study journal and briefing materials"
                      fill
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-center"
                    />
                  </div>
                  <div className="p-6 sm:p-7 space-y-4">
                    <div className="flex items-center gap-3.5">
                      <span className="w-10 h-10 rounded-xl bg-white text-[#0040c1] flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(0,64,193,0.06)]">
                        <Mail size={17} />
                      </span>
                      <div>
                        <p className="text-xs text-[#71717a]">Direct Email</p>
                        <p className="font-heading text-sm font-semibold text-[#171717]">
                          support@cubicle.com
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#dbe6fb] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#52525b]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} className="text-[#0040c1]" />
                        Mon–Sat · 08:00 – 20:00
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Globe2 size={13} className="text-[#0040c1]" />
                        WAT · GMT · EST
                      </span>
                    </div>
                  </div>
                </div>
              </ScrollScaleReveal>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
