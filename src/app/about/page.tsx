"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "@/components/ui/CubicleIcons";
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
import { ImmersionSplitLens } from "@/components/studio/ImmersionSplitLens";
import { KineticLouverDeck } from "@/components/studio/KineticLouverDeck";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import editorialDeskImg from "@/assets/images/cubicle_editorial_desk_1795786172888.jpg";
import dialogueImg from "@/assets/images/cubicle_dialogue_session_1795786174920.jpg";

const studioProof = [
  { value: "1,250+", label: "Speaking Hours", sub: "Live 1-on-1 lessons" },
  { value: "98.4%", label: "On-Time Rate", sub: "WAT, GMT & EST" },
  { value: "70%+", label: "Student Talk Time", sub: "Every lesson" },
  { value: "4.9/5", label: "Average Rating", sub: "From students" },
];

export default function AboutPage() {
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
                <MaskedTextReveal
                  as="h1"
                  text="A human way to learn a language."
                  className="font-heading text-4xl sm:text-5xl lg:text-[60px] font-medium text-[#171717] leading-[1.05] tracking-[-0.035em]"
                />

                <FizensReveal delay={0.14} y={20}>
                  <p className="text-base sm:text-lg text-[#52525b] leading-relaxed max-w-xl">
                    We built Cubicle to replace passive tap-to-match streaks with real 1-on-1 conversation.
                  </p>
                </FizensReveal>
              </div>

              <FizensReveal delay={0.2} y={20} className="space-y-6">
                <div className="flex flex-wrap items-center gap-4">
                  <FizensPillButton
                    href="/signup?redirect=/dashboard/book"
                    label="Book Free Trial"
                    variant="cobalt"
                  />
                  <Link
                    href="/how-it-works"
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium text-[#171717] hover:text-[#0040c1] transition-colors whitespace-nowrap"
                  >
                    <span>How it works</span>
                    <ArrowUpRight size={15} />
                  </Link>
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
              <div className="max-w-2xl">
                <MaskedTextReveal
                  text="Three standards we keep in every lesson."
                  className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-medium text-[#171717] tracking-[-0.03em] leading-[1.1]"
                />
              </div>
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
                className="rounded-[36px] cubicle-surface-midnight"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-8">
                    <div className="space-y-4">
                      <h2
                        className="font-heading text-3xl sm:text-4xl font-medium text-white leading-[1.12] tracking-[-0.03em]"
                        style={{ textWrap: "balance" }}
                      >
                        Why 60 live minutes beat months of app streaks
                      </h2>
                      <p className="text-sm sm:text-base text-blue-100/78 leading-relaxed max-w-xl">
                        Apps teach you to recognize words on a screen. Speaking with a tutor teaches you to answer calmly in real conversation.
                      </p>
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
