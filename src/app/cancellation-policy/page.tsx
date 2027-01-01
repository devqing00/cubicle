"use client";

import React from "react";
import { ArrowUpRight, Calendar, Clock, ShieldCheck, Sparkles } from "@/components/ui/CubicleIcons";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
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
    title: "Free Trial Eligibility",
    body: "Limited to one free 30-minute trial per student. Missed trials without notice cannot be rebooked for free.",
  },
  {
    number: "02",
    icon: Calendar,
    title: "24-Hour Free Rescheduling",
    body: "Move any paid lesson for free up to 24 hours before start time from your dashboard. Your Google Meet link updates automatically.",
  },
  {
    number: "03",
    icon: Clock,
    title: "Late Cancellations & No-Shows",
    body: "Cancellations under 24 hours—or joining more than 15 minutes late—are non-refundable.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Tutor Cancellations",
    body: "If your tutor has to reschedule, you get priority rebooking or a full credit plus a bonus lesson credit.",
  },
];

const platformNumber = (
  process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP_NUMBER || "2348000000000"
).replace(/[^0-9]/g, "");

export default function CancellationPolicyPage() {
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
            <MaskedTextReveal
              as="h1"
              text="Cancellation & Rescheduling Policy"
              className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#171717] leading-[1.06] tracking-[-0.035em]"
            />

            <FizensReveal delay={0.14} y={18}>
              <p className="text-base sm:text-lg text-[#52525b] max-w-xl mx-auto leading-relaxed">
                Simple rules for rescheduling, cancellations, and free trials.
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
              <div className="relative rounded-[32px] cubicle-surface-midnight p-8 sm:p-11 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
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
                    Need to change a booking?
                  </h2>
                  <p className="text-sm text-blue-100/75 leading-relaxed">
                    Message us on WhatsApp or manage your lesson in the dashboard.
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
                    <span>WhatsApp</span>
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
