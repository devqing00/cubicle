"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Database,
  Lock,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  FizensPillButton,
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

const PRIVACY_SECTIONS = [
  {
    id: "collection",
    number: "01",
    icon: Database,
    summary: "Essential student account fields only",
    title: "Information We Collect",
    body: "To deliver seamless 1-on-1 language coaching, Cubicle collects only the essential profile and scheduling data needed to run your private studio:",
    bullets: [
      "Full name and email address for authentication and account security.",
      "WhatsApp telephone number for booking confirmations and post-session notes.",
      "Target language track, CEFR stage, booking history, and lesson progress notes.",
    ],
  },
  {
    id: "usage",
    number: "02",
    icon: ShieldCheck,
    summary: "No data brokerage or third-party resale",
    title: "How We Use Your Data",
    body: "Your personal information is strictly used to coordinate live 1-on-1 sessions, generate private Google Meet links, process tuition payments via Bachs, and share post-class feedback. Cubicle never sells, rents, or shares student data with data brokers.",
  },
  {
    id: "payments",
    number: "03",
    icon: Lock,
    summary: "Secure third-party checkout",
    title: "Payments & Financial Security",
    body: "Cubicle never sees or stores your card details or banking credentials. All tuition payments are handled directly through our payment partners (Bachs and Paystack).",
  },
  {
    id: "retention",
    number: "04",
    icon: Trash2,
    summary: "Full student ownership & erasure on demand",
    title: "Data Retention & Deletion",
    body: "You retain complete ownership of your learning records. You may request export or permanent erasure of your account profile, messages, and booking history at any time by contacting our privacy desk.",
  },
];

export default function PrivacyPage() {
  useSmoothScroll();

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
            <FizensReveal y={16} blur={false}>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#0040c1]">
                Legal
              </p>
            </FizensReveal>

            <MaskedTextReveal
              as="h1"
              text="Privacy Policy"
              className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#060f26] leading-[1.06] tracking-[-0.035em]"
            />

            <FizensReveal delay={0.12} y={16}>
              <p className="text-sm sm:text-base text-[#556987] max-w-xl mx-auto leading-relaxed">
                How Cubicle collects, protects, and uses your personal and learning data across every 1-on-1 lesson.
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
              aria-label="Privacy sections"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
            >
              {PRIVACY_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="rounded-2xl bg-[#f6f9ff] hover:bg-[#eaf1ff] border border-[#dce6f8] px-4 py-3 transition-colors group"
                >
                  <span className="font-mono text-[10px] font-bold text-[#0040c1]">
                    {sec.number}
                  </span>
                  <p className="font-heading text-xs font-semibold text-[#060f26] group-hover:text-[#0040c1] mt-0.5 truncate">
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
            {PRIVACY_SECTIONS.map((item, idx) => {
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

                    <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#0040c1] font-medium">
                        <span className="font-mono font-bold">{item.number}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.summary}</span>
                      </div>
                      <h2 className="font-heading text-xl sm:text-2xl font-medium text-[#060f26]">
                        {item.title}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[#556987] leading-relaxed">
                        {item.body}
                      </p>
                      {item.bullets && (
                        <ul className="space-y-2 pt-1">
                          {item.bullets.map((b) => (
                            <li
                              key={b}
                              className="flex items-start gap-2.5 text-sm text-[#2b3c57]"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#0040c1] mt-2 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                </ScrollScaleReveal>
              );
            })}

            {/* Midnight Privacy Desk Card */}
            <ScrollScaleReveal yOffset={30} minScale={0.97} className="pt-4">
              <CubicleSpatialSurface
                tone="midnight"
                className="rounded-[30px] bg-[#060f26] border border-[#193064] text-white p-8 sm:p-11"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-md">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                      Privacy &amp; Data Requests
                    </p>
                    <h2 className="font-heading text-2xl font-medium text-white">
                      Request a data export or account deletion
                    </h2>
                    <p className="text-sm text-[#9cb6e2] leading-relaxed">
                      Write to{" "}
                      <a
                        href="mailto:privacy@cubicle.com"
                        className="text-white font-semibold underline"
                      >
                        privacy@cubicle.com
                      </a>{" "}
                      and our team will complete your request within 72 hours.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <FizensPillButton
                      href="/contact"
                      label="Contact Desk"
                      variant="white"
                    />
                    <Link
                      href="/terms"
                      className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      <span>Terms of Service</span>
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
