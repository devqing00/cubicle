"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import CTASection from "@/components/sections/CTASection";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
  FizensPillButton,
  VerticalScrollCounter,
} from "@/components/motion/FizensPrimitives";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { ImmersionSplitLens } from "@/components/studio/ImmersionSplitLens";
import { KineticLouverDeck } from "@/components/studio/KineticLouverDeck";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import editorialDeskImg from "@/assets/images/cubicle_editorial_desk_1795786172888.jpg";
import dialogueImg from "@/assets/images/cubicle_dialogue_session_1795786174920.jpg";

const studioProof = [
  { value: "1,250+", label: "Live Spoken Hours", sub: "Delivered 1-on-1 via Google Meet" },
  { value: "98.4%", label: "On-Time Reliability", sub: "Across WAT, GMT & EST timezones" },
  { value: "70%+", label: "Student Talk Ratio", sub: "Active output every single class" },
  { value: "4.9/5", label: "Learner Rating", sub: "Verified post-session feedback" },
];

export default function AboutPage() {
  useSmoothScroll();

  return (
    <div className="min-h-screen bg-white text-[#171717] flex flex-col justify-between">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Hero Band: Editorial Monolith + Interactive Split-Aperture Immersion Lens */}
        <section className="relative overflow-hidden bg-white pt-32 sm:pt-40 pb-20 sm:pb-24 px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 fizens-grid-bg"
          />
          <div className="relative z-10 max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 lg:pt-4">
              <div className="space-y-6">
                <FizensReveal y={18} blur={false}>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                    About Cubicle · Live 1-on-1 Language Studio
                  </p>
                </FizensReveal>

                <MaskedTextReveal
                  as="h1"
                  text="A sharper, human way to command a new language."
                  className="font-heading text-4xl sm:text-5xl lg:text-[60px] font-medium text-[#171717] leading-[1.05] tracking-[-0.035em]"
                />

                <FizensReveal delay={0.14} y={20}>
                  <p className="text-base sm:text-lg text-[#52525b] leading-relaxed max-w-xl">
                    We built Cubicle to replace passive tap-to-match streaks with real spoken immersion. Drag the lens on the right to compare silent recognition apps against a live 1-on-1 studio room.
                  </p>
                </FizensReveal>
              </div>

              <FizensReveal delay={0.2} y={20} className="space-y-6">
                <div className="flex flex-wrap items-center gap-4">
                  <FizensPillButton
                    href="/signup?redirect=/dashboard/book"
                    label="Claim Free 30-Min Trial"
                    variant="cobalt"
                  />
                  <Link
                    href="/how-it-works"
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium text-[#171717] hover:text-[#0040c1] transition-colors whitespace-nowrap"
                  >
                    <span>See how classes run</span>
                    <ArrowUpRight size={15} />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717a]">
                  <span>Spanish DELE</span>
                  <span aria-hidden="true">·</span>
                  <span>French TEF</span>
                  <span aria-hidden="true">·</span>
                  <span>German Goethe</span>
                  <span aria-hidden="true">·</span>
                  <span>Executive English</span>
                </div>
              </FizensReveal>
            </div>

            <ScrollScaleReveal
              yOffset={42}
              minScale={0.95}
              className="lg:col-span-6"
            >
              <ImmersionSplitLens studioImage={editorialDeskImg} />
            </ScrollScaleReveal>
          </div>
        </section>

        {/* Animated Studio Proof Ribbon */}
        <section className="bg-white py-12 sm:py-16 px-6">
          <div className="max-w-[1220px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {studioProof.map((item, idx) => (
              <FizensReveal
                key={item.label}
                delay={idx * 0.06}
                y={28}
                className="rounded-[24px] bg-[#f3f7ff] p-6 sm:p-7 flex flex-col justify-between gap-4"
              >
                <VerticalScrollCounter
                  value={item.value}
                  className="font-heading text-3xl sm:text-4xl font-semibold text-[#0040c1] tracking-[-0.03em] tabular-nums"
                />
                <div>
                  <p className="font-heading text-sm font-semibold text-[#171717]">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#52525b] mt-1 leading-relaxed">
                    {item.sub}
                  </p>
                </div>
              </FizensReveal>
            ))}
          </div>
        </section>

        {/* Expanding Horizontal Architectural Louver Deck */}
        <section className="bg-white py-16 sm:py-24 px-6">
          <div className="max-w-[1220px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl space-y-3">
                <FizensReveal y={16} blur={false}>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1]">
                    Built Around Real Speaking
                  </p>
                </FizensReveal>
                <MaskedTextReveal
                  text="Three teaching standards we never compromise."
                  className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-medium text-[#171717] tracking-[-0.03em] leading-[1.1]"
                />
              </div>
              <p className="text-xs font-mono text-[#71717a]">
                Select any blade to inspect standard
              </p>
            </div>

            <KineticLouverDeck />
          </div>
        </section>

        {/* Midnight-Cobalt Spatial Editorial Deep Dive */}
        <section className="bg-white py-8 sm:py-16 px-6">
          <div className="max-w-[1220px] mx-auto">
            <ScrollScaleReveal yOffset={54} minScale={0.94}>
              <CubicleSpatialSurface
                tone="midnight"
                apertureRadius={340}
                className="rounded-[36px] bg-[#060f26] text-white shadow-[0_30px_80px_rgba(6,15,38,0.22)]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-8">
                    <div className="space-y-4">
                      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#7aa8ff]">
                        Why Live Immersion Works
                      </p>
                      <h2
                        className="font-heading text-3xl sm:text-4xl font-medium text-white leading-[1.12] tracking-[-0.03em]"
                        style={{ textWrap: "balance" }}
                      >
                        Why sixty live spoken minutes outperform months of app streaks
                      </h2>
                      <p className="text-sm sm:text-base text-blue-100/78 leading-relaxed max-w-xl">
                        Recognition games teach you to spot words on a screen. Live 1-on-1 speaking trains rapid sentence retrieval under natural social timing—so you walk into interviews, cafés, and boardrooms ready to respond calmly.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-blue-100/75">
                      <span>Audited Native &amp; C2 Coaches</span>
                      <span aria-hidden="true">·</span>
                      <span>Private Google Meet Rooms</span>
                      <span aria-hidden="true">·</span>
                      <span>Pay-As-You-Go Control</span>
                    </div>

                    <div>
                      <FizensPillButton
                        href="/signup?redirect=/dashboard/book"
                        label="Book Free Trial"
                        variant="white"
                      />
                    </div>
                  </div>

                  <div className="relative lg:col-span-5 min-h-[300px] lg:min-h-[440px]">
                    <Image
                      src={dialogueImg}
                      alt="Live one-on-one language coaching dialogue on Google Meet"
                      fill
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
              </CubicleSpatialSurface>
            </ScrollScaleReveal>
          </div>
        </section>

        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
