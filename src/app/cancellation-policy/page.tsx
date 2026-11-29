"use client";

import React from "react";
import { ArrowUpRight, Calendar, Clock, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import {
  FizensPillButton,
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

const policies = [
  {
    number: "01",
    icon: Sparkles,
    title: "Complimentary Trial Eligibility",
    summary: "One free 30-minute diagnostic per learner",
    body: "Discovery trials are limited to one complimentary 30-minute session per learner. Missed trials without advance notice cannot be rebooked as free trials, though standard paid slots remain open.",
  },
  {
    number: "02",
    icon: Calendar,
    title: "24-Hour Penalty-Free Rescheduling",
    summary: "Shift any paid lesson in one tap",
    body: "Any paid session can be shifted free of charge up to 24 hours prior to its scheduled start time directly from your student dashboard—your private Google Meet room updates automatically.",
  },
  {
    number: "03",
    icon: Clock,
    title: "Late Cancellations & No-Shows",
    summary: "Protects dedicated tutor preparation windows",
    body: "Changes requested under 24 hours before class—or failing to join the Google Meet room within 15 minutes of start—are non-refundable to respect dedicated tutor reservation time.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Tutor Cancellation Guarantee",
    summary: "Priority rebooking + complimentary credit",
    body: "In the rare event an instructor must reschedule due to an unforeseen emergency, you receive an immediate full credit or priority reschedule plus a bonus lesson credit.",
  },
];

const platformNumber = (
  process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP_NUMBER || "2348000000000"
).replace(/[^0-9]/g, "");

export default function CancellationPolicyPage() {
  useSmoothScroll();

  return (
    <div className="min-h-screen bg-white text-[#171717] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-14 sm:pb-16 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[920px] mx-auto text-center space-y-5">
            <FizensReveal y={18} blur={false}>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                Booking Policy
              </p>
            </FizensReveal>

            <MaskedTextReveal
              as="h1"
              text="Cancellation & Rescheduling Policy"
              className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#171717] leading-[1.06] tracking-[-0.035em]"
            />

            <FizensReveal delay={0.14} y={18}>
              <p className="text-base sm:text-lg text-[#52525b] max-w-xl mx-auto leading-relaxed">
                Clear, balanced guidelines built to honor both your real-world schedule and dedicated 1-on-1 instructor preparation time.
              </p>
            </FizensReveal>
          </div>
        </section>

        <section className="bg-white py-10 sm:py-16 px-6 pb-24">
          <div className="max-w-[920px] mx-auto space-y-5">
            {policies.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollScaleReveal
                  key={item.title}
                  yOffset={36}
                  minScale={0.96}
                  delay={idx * 0.05}
                >
                  <div className="rounded-[28px] bg-[#f3f7ff] p-7 sm:p-9 flex flex-col sm:flex-row items-start gap-6">
                    <div className="w-11 h-11 rounded-2xl bg-white text-[#0040c1] flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(0,64,193,0.08)]">
                      <Icon size={19} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#0040c1] font-medium">
                        <span className="font-mono">{item.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.summary}</span>
                      </div>
                      <h2 className="font-heading text-xl sm:text-2xl font-medium text-[#171717]">
                        {item.title}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[#52525b] leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </ScrollScaleReveal>
              );
            })}

            <ScrollScaleReveal yOffset={36} minScale={0.96} className="pt-6">
              <div className="relative rounded-[32px] bg-[#060f26] text-white p-8 sm:p-11 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_60px_rgba(6,15,38,0.2)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse 60% 60% at 90% 18%, rgba(41, 112, 255, 0.32) 0%, rgba(41, 112, 255, 0) 70%)",
                  }}
                />
                <div className="relative z-10 space-y-2 max-w-md">
                  <h2 className="font-heading text-2xl font-medium text-white">
                    Need help adjusting an active booking?
                  </h2>
                  <p className="text-sm text-blue-100/75 leading-relaxed">
                    Reach our student desk directly on WhatsApp or open your dashboard to move a session.
                  </p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
                  <FizensPillButton
                    href="/dashboard"
                    label="Open Dashboard"
                    variant="white"
                  />
                  <a
                    href={`https://wa.me/${platformNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    <span>WhatsApp Desk</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </ScrollScaleReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
