"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CreditCard,
  FileCheck2,
  Mail,
  Scale,
  ShieldAlert,
  UserCheck,
} from "@/components/ui/CubicleIcons";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  FizensPillButton,
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

const TERMS_SECTIONS = [
  {
    id: "acceptance",
    number: "01",
    icon: FileCheck2,
    title: "Overview & Acceptance",
    body: "By creating an account, booking a trial, or taking 1-on-1 lessons on Cubicle, you agree to these Terms of Service.",
  },
  {
    id: "accounts",
    number: "02",
    icon: UserCheck,
    title: "Accounts & Responsibilities",
    body: "Please provide an accurate email and WhatsApp number for booking links and confirmations. Accounts and credits are personal and non-transferable.",
  },
  {
    id: "payments",
    number: "03",
    icon: CreditCard,
    title: "Bookings & Payments",
    body: "Paid lessons are settled upfront via Bachs or Paystack and confirmed once payment succeeds:",
    tiers: [
      { name: "Free Trial", duration: "30 min", fee: "₦0 (1 per learner)" },
      { name: "Standard", duration: "60 min", fee: "₦15,000 / session" },
      { name: "Intensive", duration: "90 min", fee: "₦25,000 / session" },
    ],
  },
  {
    id: "conduct",
    number: "04",
    icon: ShieldAlert,
    title: "Code of Conduct",
    body: "Harassment, abusive language, or disruptive behavior during a 1-on-1 lesson is not tolerated. Tutors may end a session immediately without refund if violated.",
  },
  {
    id: "ip",
    number: "05",
    icon: Scale,
    title: "Intellectual Property",
    body: "Lesson materials, PDFs, designs, and Cubicle branding belong to Cubicle and may not be redistributed or resold without permission.",
  },
  {
    id: "contact",
    number: "06",
    icon: Mail,
    title: "Questions & Contact",
    body: "For questions about these Terms, billing, or credits, email support@cubicle.com.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-[#060f26] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Editorial Hero */}
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-12 sm:pb-16 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[920px] mx-auto text-center space-y-5">
            <MaskedTextReveal
              as="h1"
              text="Terms of Service"
              className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#060f26] leading-[1.06] tracking-[-0.035em]"
            />

            <FizensReveal delay={0.12} y={16}>
              <p className="text-sm sm:text-base text-[#556987] max-w-xl mx-auto leading-relaxed">
                Terms covering accounts, billing, conduct, and materials.
              </p>
            </FizensReveal>

            <FizensReveal delay={0.18} y={12}>
              <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#6d7f9c] pt-1">
                <span>Effective: August 10, 2026</span>
                <span aria-hidden="true">·</span>
                <span>Last Updated: November 2026</span>
              </div>
            </FizensReveal>
          </div>
        </section>

        {/* Quick-Jump Section Index */}
        <section className="bg-white px-6 pb-8">
          <div className="max-w-[920px] mx-auto">
            <nav
              aria-label="Terms sections"
              className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
            >
              {TERMS_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="rounded-2xl bg-[#f6f9ff] hover:bg-[#eaf1ff] border border-[#dce6f8] px-4 py-3 transition-colors group"
                >
                  <span className="font-mono text-[10px] font-bold text-[#0040c1]">
                    {sec.number}
                  </span>
                  <p className="font-heading text-xs font-semibold text-[#060f26] group-hover:text-[#0040c1] mt-0.5">
                    {sec.title}
                  </p>
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* Clauses */}
        <section className="bg-white py-6 px-6 pb-24">
          <div className="max-w-[920px] mx-auto space-y-5">
            {TERMS_SECTIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollScaleReveal
                  key={item.id}
                  yOffset={30}
                  minScale={0.97}
                  delay={idx * 0.04}
                >
                  <article
                    id={item.id}
                    className="scroll-mt-28 rounded-[26px] bg-[#f6f9ff] border border-[#e3ecfb] p-7 sm:p-9 flex flex-col sm:flex-row items-start gap-6"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white border border-[#dce6f8] text-[#0040c1] flex items-center justify-center shrink-0">
                      <Icon size={19} />
                    </div>

                    <div className="space-y-3 flex-1 w-full">
                      <h2 className="font-heading text-xl sm:text-2xl font-medium text-[#060f26]">
                        {item.title}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[#556987] leading-relaxed">
                        {item.body}
                      </p>

                      {item.tiers && (
                        <div className="mt-3 rounded-2xl bg-white border border-[#dce6f8] overflow-hidden">
                          <div className="divide-y divide-[#eef3fb] text-xs">
                            {item.tiers.map((t) => (
                              <div
                                key={t.name}
                                className="px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                              >
                                <span className="font-heading font-semibold text-[#060f26]">
                                  {t.name}
                                </span>
                                <div className="flex items-center gap-4 font-mono tabular-nums">
                                  <span className="text-[#6d7f9c]">{t.duration}</span>
                                  <span className="font-bold text-[#0040c1]">{t.fee}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                </ScrollScaleReveal>
              );
            })}

            {/* Midnight Legal & Policy Links Card */}
            <ScrollScaleReveal yOffset={30} minScale={0.97} className="pt-4">
              <CubicleSpatialSurface
                tone="midnight"
                className="rounded-[30px] cubicle-surface-midnight p-8 sm:p-11"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-md">
                    <h2 className="font-heading text-2xl font-medium text-white">
                      Need booking or privacy details?
                    </h2>
                    <p className="text-sm text-[#9cb6e2] leading-relaxed">
                      View our rescheduling policy or email{" "}
                      <a
                        href="mailto:support@cubicle.com"
                        className="text-white font-semibold underline"
                      >
                        support@cubicle.com
                      </a>
                      .
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <FizensPillButton
                      href="/cancellation-policy"
                      label="Cancellation Policy"
                      variant="white"
                    />
                    <Link
                      href="/privacy"
                      className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      <span>Privacy Policy</span>
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              </CubicleSpatialSurface>
            </ScrollScaleReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
