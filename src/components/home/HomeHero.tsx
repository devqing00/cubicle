"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "@/components/ui/CubicleIcons";
import { MagneticCta } from "@/components/home/HomePrimitives";
import AdaptiveDeviceMockup from "@/components/home/AdaptiveDeviceMockup";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Masked kinetic line-by-line entrance
        gsap.from("[data-hero-line]", {
          yPercent: 108,
          duration: 0.9,
          stagger: 0.085,
          ease: "power4.out",
          delay: 0.05,
        });

        gsap.from("[data-hero-fade]", {
          y: 18,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.18,
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative bg-[#fcfaf7] pt-28 sm:pt-32 lg:pt-36 pb-16 sm:pb-24 overflow-x-clip"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Editorial Headline + Baseline-Aligned Action Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <h1 className="font-heading text-[2.75rem] sm:text-[4rem] lg:text-[4.65rem] xl:text-[5.25rem] font-medium text-[#0b1224] leading-[0.98] tracking-[-0.04em] text-balance">
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block will-change-transform">
                  Speak fluently
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block will-change-transform">
                  in the rooms
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span
                  data-hero-line
                  className="block text-[#0038d6] will-change-transform"
                >
                  that matter.
                </span>
              </span>
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-2 space-y-6">
            <p
              data-hero-fade
              className="text-[16px] sm:text-[17px] text-[#3a4256] leading-[1.6] max-w-[44ch]"
            >
              Private 1-on-1 Spanish, French, German, and Business English
              coaching on Google Meet—with WhatsApp recaps after every lesson.
            </p>

            <div
              data-hero-fade
              className="flex flex-wrap items-center gap-3"
            >
              <MagneticCta>
                <Link
                  href="/signup?redirect=/dashboard/book"
                  className="group cubicle-btn-primary inline-flex items-center gap-2.5 pl-6 pr-2.5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap"
                >
                  <span>Book Free 30-Min Trial</span>
                  <span className="w-8 h-8 rounded-full bg-white/95 text-[#0038d6] flex items-center justify-center transition-transform duration-300 group-hover:rotate-12">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              </MagneticCta>

              <Link
                href="#journey"
                className="cubicle-btn-glass inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium whitespace-nowrap"
              >
                <span>See How It Works</span>
              </Link>
            </div>

            <p
              data-hero-fade
              className="text-xs text-[#5c6578] tracking-[0.01em]"
            >
              First 30-min trial is{" "}
              <span className="font-semibold text-[#0b1224] tabular-nums">
                ₦0
              </span>{" "}
              · No subscription · Free 24h reschedule
            </p>
          </div>
        </div>

        {/* Adaptive Apple Hardware Mockup: MacBook Pro / iPad Pro / iPhone 17 Pro */}
        <div data-hero-fade>
          <AdaptiveDeviceMockup />
        </div>
      </div>
    </section>
  );
}
