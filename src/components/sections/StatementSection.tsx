"use client";

import React, { useRef } from "react";
import { Clock, Globe2, MessageSquare, Sparkles } from "lucide-react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import {
  FizensPillButton,
  FizensReveal,
  ScrollManifestoText,
  ScrollParallax,
} from "@/components/motion/FizensPrimitives";

export default function StatementSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.85", "center 0.45"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 95, damping: 22, mass: 0.4 });
  const hairlineScale = useTransform(smooth, [0, 1], [0.1, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-white py-28 sm:py-36 px-6 overflow-x-clip"
    >
      {/* Organic mesh-masked architectural grid pockets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 fizens-grid-bg"
      />

      <div className="relative max-w-[1220px] mx-auto">
        {/* 4 Floating Pastel Pill Medallions with Dramatic Opposing Scroll Parallax, Tilt & Float */}
        {/* Top-Left Medallion */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -top-6 left-2 xl:left-6 z-10 pointer-events-none"
        >
          <ScrollParallax
            offset={145}
            xOffset={-48}
            rotateFrom={-22}
            rotateTo={16}
            scaleFrom={0.9}
            scaleTo={1.08}
          >
            <div className="fizens-float-slow h-[82px] rounded-full bg-[#e2e7ff] shadow-[0_16px_38px_rgba(0,64,193,0.14)] flex items-center justify-center gap-3 pl-4 pr-6 whitespace-nowrap">
              <span className="w-11 h-11 rounded-full bg-white text-[#0040c1] flex items-center justify-center shadow-sm shrink-0">
                <Globe2 size={22} />
              </span>
              <span className="font-mono text-xs font-semibold text-[#1e3a8a] whitespace-nowrap">
                4 Tracks
              </span>
            </div>
          </ScrollParallax>
        </div>

        {/* Top-Right Medallion */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-10 right-2 xl:right-6 z-10 pointer-events-none"
        >
          <ScrollParallax
            offset={-152}
            xOffset={52}
            rotateFrom={22}
            rotateTo={-16}
            scaleFrom={0.9}
            scaleTo={1.08}
          >
            <div className="fizens-float-alt h-[82px] rounded-full bg-[#dff3fb] shadow-[0_16px_38px_rgba(14,116,144,0.14)] flex items-center justify-center gap-3 pl-4 pr-6 whitespace-nowrap">
              <span className="w-11 h-11 rounded-full bg-white text-[#0284c7] flex items-center justify-center shadow-sm shrink-0">
                <Clock size={22} />
              </span>
              <span className="font-mono text-xs font-semibold text-[#0c4a6e] whitespace-nowrap">
                60 min
              </span>
            </div>
          </ScrollParallax>
        </div>

        {/* Bottom-Left Medallion */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -bottom-8 left-10 xl:left-20 z-10 pointer-events-none"
        >
          <ScrollParallax
            offset={-138}
            xOffset={-50}
            rotateFrom={20}
            rotateTo={-20}
            scaleFrom={0.92}
            scaleTo={1.08}
          >
            <div className="fizens-float-alt h-[82px] rounded-full bg-[#eff4ff] border border-[#d6e4ff] shadow-[0_16px_38px_rgba(0,64,193,0.12)] flex items-center justify-center gap-3 pl-4 pr-6 whitespace-nowrap">
              <span className="w-11 h-11 rounded-full bg-[#0040c1] text-white flex items-center justify-center shadow-sm shrink-0">
                <MessageSquare size={20} />
              </span>
              <span className="font-mono text-xs font-semibold text-[#0040c1] whitespace-nowrap">
                Recaps
              </span>
            </div>
          </ScrollParallax>
        </div>

        {/* Bottom-Right Medallion */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -bottom-10 right-8 xl:right-16 z-10 pointer-events-none"
        >
          <ScrollParallax
            offset={148}
            xOffset={48}
            rotateFrom={-20}
            rotateTo={20}
            scaleFrom={0.92}
            scaleTo={1.08}
          >
            <div className="fizens-float-slow h-[82px] rounded-full bg-[#f3e8ff] shadow-[0_16px_38px_rgba(107,33,168,0.12)] flex items-center justify-center gap-3 pl-4 pr-6 whitespace-nowrap">
              <span className="w-11 h-11 rounded-full bg-white text-[#7e22ce] flex items-center justify-center shadow-sm shrink-0">
                <Sparkles size={20} />
              </span>
              <span className="font-mono text-xs font-semibold text-[#581c87] whitespace-nowrap">
                CEFR C1
              </span>
            </div>
          </ScrollParallax>
        </div>

        {/* Centerpiece Giant Cobalt Scroll-Illuminated Statement */}
        <div className="relative z-20 max-w-[780px] mx-auto text-center">
          <ScrollManifestoText
            text="Cubicle is an all-in-one studio for live human coaching and real fluency."
            variant="cobalt"
            showProgressLine={false}
            className="font-heading text-4xl sm:text-5xl lg:text-[62px] font-medium leading-[1.12] tracking-[-0.03em] mb-12"
          />

          {/* Centered Subcopy Flanked by Scroll-Expanding Tapered Cobalt Hairlines */}
          <FizensReveal className="flex flex-col items-center gap-8">
            <div className="flex items-center justify-center gap-5 sm:gap-7 max-w-xl mx-auto">
              <motion.span
                aria-hidden="true"
                style={{ scaleX: hairlineScale, transformOrigin: "right center" }}
                className="hidden sm:block h-[1.5px] w-16 shrink-0 bg-gradient-to-r from-transparent to-[#0040c1]"
              />
              <p className="text-sm sm:text-[15px] text-[#3f3f46] leading-relaxed">
                Experience the confidence that comes from speaking with vetted tutors on Google Meet—backed by clear WhatsApp recaps.
              </p>
              <motion.span
                aria-hidden="true"
                style={{ scaleX: hairlineScale, transformOrigin: "left center" }}
                className="hidden sm:block h-[1.5px] w-16 shrink-0 bg-gradient-to-l from-transparent to-[#0040c1]"
              />
            </div>

            <FizensPillButton
              href="/signup?redirect=/dashboard/book"
              label="Get Started Free"
              variant="ice"
            />
          </FizensReveal>
        </div>
      </div>
    </section>
  );
}
