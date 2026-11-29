"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { TESTIMONIALS_ROW_ONE, TESTIMONIALS_ROW_TWO, TestimonialItem } from "@/lib/marketing-data";
import {
  FizensReveal,
  MaskedTextReveal,
  ScrollScaleReveal,
  VerticalScrollCounter,
} from "@/components/motion/FizensPrimitives";

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <article className="w-[330px] sm:w-[376px] shrink-0 rounded-[26px] bg-[#f7f9ff] hover:bg-[#eff4ff] p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors">
      <p className="text-sm sm:text-[15px] text-[#171717] leading-relaxed">
        &ldquo;{item.quote}&rdquo;
      </p>
      <div className="pt-4 border-t border-[#e0eaff] flex items-center justify-between gap-3">
        <div>
          <p className="font-heading text-sm font-semibold text-[#171717]">{item.name}</p>
          <p className="text-xs text-[#52525b]">
            {item.role} · {item.city}
          </p>
        </div>
        <span className="text-[11px] font-semibold text-[#0040c1] shrink-0">
          {item.track}
        </span>
      </div>
    </article>
  );
}

const statCards = [
  { displayValue: "1,250+", label: "Live 1-on-1 spoken hours taught", accent: false },
  { displayValue: "98.4%", label: "Target CEFR & exam readiness", accent: false },
  { displayValue: "24h", label: "Penalty-free reschedule window", accent: true },
  { displayValue: "4.9/5", label: "Verified learner session rating", accent: false },
];

export default function MetricsTestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollY, scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 84,
    damping: 20,
    mass: 0.45,
  });

  // Framer Motion scroll-velocity reactive skew layered over opposing scroll-scrubbed marquee drift
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 32, stiffness: 260 });
  const marqueeSkew = useTransform(smoothVelocity, [-1800, 1800], [-4.5, 4.5]);
  const rowOneDrift = useTransform(smoothScroll, [0, 1], [280, -360]);
  const rowTwoDrift = useTransform(smoothScroll, [0, 1], [-360, 280]);

  return (
    <section
      ref={sectionRef}
      className="bg-white py-24 sm:py-32 overflow-x-clip"
    >
      <div className="max-w-[1220px] mx-auto px-6">
        {/* Fizens Statistics Section */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <FizensReveal y={24} blur={false}>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
              Statistics
            </p>
          </FizensReveal>
          <MaskedTextReveal
            text="Proven Momentum Across Every Track"
            className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-24">
          {statCards.map((stat, idx) => (
            <ScrollScaleReveal
              key={stat.label}
              yOffset={64 + idx * 24}
              minScale={0.85}
              rotateFrom={idx % 2 === 0 ? -3.2 : 3.2}
              rotateXFrom={14}
              delay={idx * 0.07}
              className="flex"
            >
              <motion.div
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className={`w-full rounded-[28px] p-7 sm:p-8 flex flex-col justify-between gap-4 ${
                  stat.accent
                    ? "fizens-cobalt-grid-bg text-white shadow-[0_22px_52px_rgba(0,64,193,0.22)]"
                    : "bg-[#f3f7ff] text-[#171717]"
                }`}
              >
                <div
                  className={`font-heading text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-none ${
                    stat.accent ? "text-white" : "text-[#0040c1]"
                  }`}
                >
                  <VerticalScrollCounter value={stat.displayValue} />
                </div>
                <p
                  className={`text-sm leading-snug ${
                    stat.accent ? "text-blue-100" : "text-[#52525b]"
                  }`}
                >
                  {stat.label}
                </p>
              </motion.div>
            </ScrollScaleReveal>
          ))}
        </div>

        {/* Testimonials Header + Rating Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <FizensReveal y={24} blur={false}>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
                Testimonials
              </p>
            </FizensReveal>
            <MaskedTextReveal
              text="Our Learners Talk About the Shift"
              className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1] max-w-lg"
            />
          </div>

          <FizensReveal delay={0.1} y={32}>
            <div className="rounded-[24px] bg-[#f3f7ff] px-7 py-5 flex items-center gap-5 self-start md:self-auto">
              <div className="font-heading text-3xl sm:text-4xl font-semibold text-[#0040c1] tabular-nums leading-none">
                <VerticalScrollCounter value="4.9/5" />
              </div>
              <div className="text-xs text-[#3f3f46] leading-snug">
                <p className="font-semibold text-[#171717]">Verified Student Reviews</p>
                <p>Across Spanish, French, German &amp; English</p>
              </div>
            </div>
          </FizensReveal>
        </div>
      </div>

      {/* Dual Counter-Scrolling Marquee Rows with Real-Time Scroll Parallax Drift & Velocity Skew */}
      <div className="fizens-marquee-wrapper space-y-5">
        <div className="overflow-hidden">
          <motion.div style={{ x: rowOneDrift, skewX: marqueeSkew }} className="will-change-transform">
            <div className="fizens-marquee-left gap-5 px-2.5">
              {[...TESTIMONIALS_ROW_ONE, ...TESTIMONIALS_ROW_ONE].map((item, idx) => (
                <TestimonialCard key={`row1-${item.name}-${idx}`} item={item} />
              ))}
            </div>
          </motion.div>
        </div>

        <div className="overflow-hidden">
          <motion.div style={{ x: rowTwoDrift, skewX: marqueeSkew }} className="will-change-transform">
            <div className="fizens-marquee-right gap-5 px-2.5">
              {[...TESTIMONIALS_ROW_TWO, ...TESTIMONIALS_ROW_TWO].map((item, idx) => (
                <TestimonialCard key={`row2-${item.name}-${idx}`} item={item} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
