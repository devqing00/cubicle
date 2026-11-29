"use client";

import React from "react";
import Link from "next/link";
import {
  FizensPillButton,
  RollingText,
  ScrollParallax,
  ScrollScaleReveal,
} from "@/components/motion/FizensPrimitives";

export default function CTASection() {
  return (
    <section className="bg-white py-20 sm:py-28 px-6">
      <div className="max-w-[1220px] mx-auto">
        <ScrollScaleReveal yOffset={104} minScale={0.84} rotateFrom={-1.8} rotateXFrom={14}>
          <div className="w-full rounded-[32px] fizens-cobalt-grid-bg text-white px-7 py-14 sm:px-14 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10 relative overflow-hidden shadow-[0_28px_68px_rgba(0,64,193,0.24)]">
            <ScrollParallax
              offset={44}
              xOffset={140}
              className="pointer-events-none absolute -top-24 -right-24 w-96 h-96"
            >
              <div
                aria-hidden="true"
                className="w-full h-full rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.26)_0%,rgba(255,255,255,0)_70%)]"
              />
            </ScrollParallax>

            <div className="relative z-10 max-w-2xl space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-blue-200">
                Begin Fluency Today
              </p>
              <h2
                className="font-heading text-3xl sm:text-5xl font-medium text-white tracking-[-0.03em] leading-[1.1]"
                style={{ textWrap: "balance" }}
              >
                Your First Fluent Conversation Starts Here
              </h2>
              <p className="text-sm sm:text-base text-blue-100 max-w-xl leading-relaxed">
                Book your free 30-minute trial lesson on Google Meet—no card details required, instant confirmation.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-4 shrink-0">
              <FizensPillButton
                href="/signup?redirect=/dashboard/book"
                label="Claim Free Trial"
                variant="white"
              />

              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/30 text-white hover:bg-white/10 text-sm font-medium transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <RollingText text="Talk to Us" />
              </Link>
            </div>
          </div>
        </ScrollScaleReveal>
      </div>
    </section>
  );
}
