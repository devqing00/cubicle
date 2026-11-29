"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUp, ArrowUpRight, Globe2, MessageSquare, Video } from "lucide-react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { validateQuickStartEmail } from "@/lib/marketing-data";
import {
  FizensReveal,
  RollingText,
} from "@/components/motion/FizensPrimitives";

const platformNumber = (
  process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP_NUMBER || "2348000000000"
).replace(/[^0-9]/g, "");

const languageTracks = [
  { name: "Spanish · DELE", href: "/signup?redirect=/dashboard/book" },
  { name: "French · TEF", href: "/signup?redirect=/dashboard/book" },
  { name: "German · Goethe", href: "/signup?redirect=/dashboard/book" },
  { name: "Executive English", href: "/signup?redirect=/dashboard/book" },
];

/**
 * Full-container-width monumental CUBICLE wordmark with GPU-composited interactive
 * cubicle-grid cursor illumination (zero React re-renders on pointer move).
 */
function InteractiveCubicleWordmark() {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);

  const pxX = useMotionValue(0);
  const pxY = useMotionValue(0);
  const cellX = useMotionValue(-120);
  const cellY = useMotionValue(-120);
  const spotOpacity = useMotionValue(0);

  const smoothPxX = useSpring(pxX, { stiffness: 260, damping: 28, mass: 0.35 });
  const smoothPxY = useSpring(pxY, { stiffness: 260, damping: 28, mass: 0.35 });
  const smoothCellX = useSpring(cellX, { stiffness: 360, damping: 32, mass: 0.3 });
  const smoothCellY = useSpring(cellY, { stiffness: 360, damping: 32, mass: 0.3 });
  const smoothOpacity = useSpring(spotOpacity, { stiffness: 220, damping: 26 });

  const letterGridMask = useMotionTemplate`radial-gradient(235px circle at ${smoothPxX}px ${smoothPxY}px, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.92) 42%, rgba(0, 0, 0, 0.32) 72%, rgba(0, 0, 0, 0) 100%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    pxX.set(relX);
    pxY.set(relY);

    // Snap an architectural cubicle tile highlight to the 32px cell grid inside SVG space
    const svgX = (relX / rect.width) * 1200;
    const svgY = (relY / rect.height) * 218;
    cellX.set(Math.floor(svgX / 32) * 32);
    cellY.set(Math.floor(svgY / 32) * 32);
    spotOpacity.set(1);
  };

  const handlePointerLeave = () => {
    spotOpacity.set(0);
  };

  const baseGradId = `cubicle-base-grad-${uid}`;
  const miniGridId = `cubicle-mini-grid-${uid}`;
  const cellGridId = `cubicle-cell-grid-${uid}`;
  const textClipId = `cubicle-text-clip-${uid}`;

  const wordmarkTextStyle: React.CSSProperties = {
    fontFamily: "var(--font-jakarta), var(--font-freigeist), sans-serif",
    fontWeight: 800,
    fontSize: "242px",
  };

  return (
    <div
      ref={containerRef}
      data-testid="footer-cubicle-wordmark"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Cubicle"
      className="relative w-full py-1 sm:py-3 select-none cursor-crosshair overflow-visible"
    >
      {/* Completely borderless floating radial aura behind the letterforms */}
      <motion.div
        aria-hidden="true"
        style={{
          x: smoothPxX,
          y: smoothPxY,
          opacity: smoothOpacity,
          background:
            "radial-gradient(circle, rgba(41, 112, 255, 0.22) 0%, rgba(0, 64, 193, 0.07) 44%, rgba(0, 64, 193, 0) 70%)",
        }}
        className="pointer-events-none absolute top-0 left-0 -ml-[210px] -mt-[210px] w-[420px] h-[420px] rounded-full"
      />

      {/* Layer 1: Base Monumental Edge-to-Edge Full-Container-Width CUBICLE Wordmark */}
      <svg
        viewBox="0 0 1200 218"
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 block w-full h-auto"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={baseGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#93b4ff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#0040c1" stopOpacity="0.025" />
          </linearGradient>
        </defs>
        <text
          x="2"
          y="192"
          textAnchor="start"
          textLength="1196"
          lengthAdjust="spacingAndGlyphs"
          fill={`url(#${baseGradId})`}
          stroke="rgba(147, 180, 255, 0.16)"
          strokeWidth="1.2"
          style={wordmarkTextStyle}
        >
          CUBICLE
        </text>
      </svg>

      {/* Layer 2: GPU-Composited Cursor-Masked Architectural Cubicle Grid Inside Letterforms */}
      <motion.div
        aria-hidden="true"
        style={{
          opacity: smoothOpacity,
          WebkitMaskImage: letterGridMask,
          maskImage: letterGridMask,
        }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center py-1 sm:py-3"
      >
        <svg
          viewBox="0 0 1200 218"
          preserveAspectRatio="xMidYMid meet"
          className="block w-full h-auto"
        >
          <defs>
            {/* Fine micro-drafting grid */}
            <pattern
              id={miniGridId}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 8 0 L 0 0 0 8"
                fill="none"
                stroke="rgba(147, 197, 253, 0.22)"
                strokeWidth="0.6"
              />
            </pattern>

            {/* Primary 32x32 architectural cubicle cells */}
            <pattern
              id={cellGridId}
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <rect width="32" height="32" fill={`url(#${miniGridId})`} />
              <rect
                x="2"
                y="2"
                width="28"
                height="28"
                rx="3.5"
                fill="rgba(41, 112, 255, 0.34)"
                stroke="rgba(191, 219, 254, 0.92)"
                strokeWidth="1.35"
              />
              {/* Architectural inner cubicle room corner detail */}
              <rect
                x="6"
                y="6"
                width="9"
                height="9"
                rx="1.5"
                fill="rgba(255, 255, 255, 0.3)"
              />
              <circle cx="32" cy="32" r="1.8" fill="#ffffff" fillOpacity="0.95" />
            </pattern>

            {/* Clip strictly to edge-to-edge CUBICLE letterforms */}
            <clipPath id={textClipId}>
              <text
                x="2"
                y="192"
                textAnchor="start"
                textLength="1196"
                lengthAdjust="spacingAndGlyphs"
                style={wordmarkTextStyle}
              >
                CUBICLE
              </text>
            </clipPath>
          </defs>

          <g clipPath={`url(#${textClipId})`}>
            <rect width="1200" height="218" fill="rgba(0, 64, 193, 0.65)" />
            <rect width="1200" height="218" fill={`url(#${cellGridId})`} />
            {/* Snapped active cubicle cell beacon under pointer */}
            <motion.rect
              x={smoothCellX}
              y={smoothCellY}
              width={32}
              height={32}
              rx={4}
              fill="rgba(255, 255, 255, 0.42)"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </g>

          {/* Luminous precision outline under spotlight */}
          <text
            x="2"
            y="192"
            textAnchor="start"
            textLength="1196"
            lengthAdjust="spacingAndGlyphs"
            fill="none"
            stroke="#bfdbfe"
            strokeWidth="2.4"
            style={wordmarkTextStyle}
          >
            CUBICLE
          </text>
        </svg>
      </motion.div>
    </div>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "error" | "success";
    text: string;
    signupHref?: string;
  } | null>(null);

  const handleQuickStart = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateQuickStartEmail(email);
    if (!result.valid) {
      setStatusMessage({ type: "error", text: result.error || "Invalid email." });
      return;
    }

    setStatusMessage({
      type: "success",
      text: "Ready—continue with your free 30-minute diagnostic booking.",
      signupHref: `/signup?email=${encodeURIComponent(result.normalized)}&redirect=/dashboard/book`,
    });
    setEmail("");
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative bg-white pt-8 px-3 sm:px-6 pb-4 sm:pb-6 overflow-x-clip">
      <div className="relative max-w-[1320px] mx-auto rounded-[32px] sm:rounded-[44px] bg-[#060f26] text-white overflow-hidden shadow-[0_32px_90px_rgba(3,12,38,0.28)]">
        {/* Organic mesh-masked midnight-cobalt grid atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 58% 48% at 14% 10%, rgba(0, 64, 193, 0.44) 0%, rgba(0, 64, 193, 0) 72%), radial-gradient(ellipse 52% 46% at 88% 82%, rgba(41, 112, 255, 0.28) 0%, rgba(41, 112, 255, 0) 70%), radial-gradient(ellipse 68% 60% at 50% 100%, rgba(6, 15, 38, 0.96) 0%, rgba(6, 15, 38, 0) 76%), linear-gradient(to right, rgba(255, 255, 255, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.055) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 100% 100%, 100% 100%, 60px 60px, 60px 60px",
          }}
        />

        <div className="relative z-10 px-6 sm:px-12 lg:px-16 pt-14 sm:pt-20 pb-8 sm:pb-10 space-y-14 sm:space-y-16">
          {/* Top Editorial Band (Zero horizontal dividers — clean architectural spacing) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <FizensReveal className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2.5">
                <Image
                  src="/images/cubicle_logo_white.png"
                  alt="Cubicle"
                  width={26}
                  height={28}
                  style={{ width: "26px", height: "28px" }}
                  className="object-contain"
                />
                <span className="font-heading text-xl font-semibold tracking-[-0.02em] text-white">
                  Cubicle
                </span>
              </div>

              <h2
                className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-medium text-white leading-[1.12] tracking-[-0.03em] max-w-lg"
                style={{ textWrap: "balance" }}
              >
                Speak fluently in the rooms that matter most.
              </h2>

              <p className="text-sm sm:text-[15px] text-blue-100/72 max-w-md leading-relaxed">
                Private 1-on-1 Spanish, French, German, and Executive English coaching delivered live on Google Meet—pay per lesson, with flexible scheduling.
              </p>
            </FizensReveal>

            <FizensReveal delay={0.08} className="lg:col-span-6 lg:pl-8 space-y-4">
              <label
                htmlFor="footer-quickstart-email"
                className="block text-xs font-medium uppercase tracking-[0.08em] text-blue-200/80"
              >
                Book your free 30-minute trial
              </label>

              <form
                onSubmit={handleQuickStart}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-[26px] sm:rounded-full bg-white/[0.06] border border-white/12 focus-within:border-[#4d8dff]/80 focus-within:bg-white/[0.09] focus-within:shadow-[0_0_0_4px_rgba(41,112,255,0.2)] transition-all backdrop-blur-md"
              >
                <input
                  id="footer-quickstart-email"
                  type="email"
                  suppressHydrationWarning
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (statusMessage) setStatusMessage(null);
                  }}
                  placeholder="Enter your work or personal email"
                  className="flex-1 min-w-0 px-5 py-3 bg-transparent text-sm text-white placeholder:text-blue-100/45 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 rounded-full"
                />
                <button
                  type="submit"
                  className="group inline-flex items-center justify-center gap-2.5 pl-6 pr-2.5 py-2 rounded-full bg-white hover:bg-[#eff4ff] text-[#0040c1] text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RollingText text="Continue" />
                  <span className="w-8 h-8 rounded-full bg-[#0040c1] text-white flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-12">
                    <ArrowUpRight size={15} strokeWidth={2.2} />
                  </span>
                </button>
              </form>

              {statusMessage && (
                <div className="flex items-center justify-between gap-3 text-xs pt-1 px-2">
                  <span
                    className={
                      statusMessage.type === "error"
                        ? "text-rose-300"
                        : "text-emerald-300 font-medium"
                    }
                  >
                    {statusMessage.text}
                  </span>
                  {statusMessage.signupHref && (
                    <Link
                      href={statusMessage.signupHref}
                      className="inline-flex items-center gap-1 font-medium text-white hover:text-blue-200 whitespace-nowrap shrink-0"
                    >
                      <span>Pick slot</span>
                      <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
              )}

              {/* Studio Meta Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-blue-100/60">
                <span className="inline-flex items-center gap-1.5">
                  <Video size={13} className="text-[#4d8dff]" />
                  Private Google Meet rooms
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare size={13} className="text-[#4d8dff]" />
                  Post-session WhatsApp recaps
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 size={13} className="text-[#4d8dff]" />
                  WAT · GMT · EST
                </span>
              </div>
            </FizensReveal>
          </div>

          {/* Middle Multi-Column Architectural Navigation (No dividers) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            <div className="space-y-4">
              <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-blue-200/60">
                Platform
              </h4>
              <ul className="space-y-3 text-sm text-blue-50/80">
                <li>
                  <Link href="/" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="Home" />
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="About Cubicle" />
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="How It Works" />
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="Pricing" />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-blue-200/60">
                Language Tracks
              </h4>
              <ul className="space-y-3 text-sm text-blue-50/80">
                {languageTracks.map((track) => (
                  <li key={track.name}>
                    <Link
                      href={track.href}
                      className="group inline-flex hover:text-white transition-colors"
                    >
                      <RollingText text={track.name} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-blue-200/60">
                Support
              </h4>
              <ul className="space-y-3 text-sm text-blue-50/80">
                <li>
                  <Link href="/faq" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="FAQ" />
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="Contact Us" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signup?redirect=/dashboard/book"
                    className="group inline-flex hover:text-white transition-colors"
                  >
                    <RollingText text="Book Free Trial" />
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="Student Log In" />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.1em] text-blue-200/60">
                Legal &amp; Desk
              </h4>
              <ul className="space-y-3 text-sm text-blue-50/80">
                <li>
                  <Link
                    href="/cancellation-policy"
                    className="group inline-flex hover:text-white transition-colors"
                  >
                    <RollingText text="Rescheduling Policy" />
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="Terms of Service" />
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="group inline-flex hover:text-white transition-colors">
                    <RollingText text="Privacy Policy" />
                  </Link>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${platformNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-[#7aa8ff] hover:text-white transition-colors"
                  >
                    <RollingText text="WhatsApp Desk" />
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Edge-to-Edge Full-Container-Width Interactive CUBICLE Grid Wordmark */}
          <InteractiveCubicleWordmark />

          {/* Bottom Legal & Back-to-Top Bar (No divider) */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-100/55">
            <p>© 2026 Cubicle Language Coaching. All rights reserved.</p>

            <div className="flex items-center gap-3">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/[0.08] hover:bg-white text-white hover:text-[#0040c1] border border-white/12 text-xs font-medium transition-colors"
              >
                <RollingText text="Contact Us" />
              </Link>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Scroll back to top"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/15 text-blue-100 hover:text-white border border-white/10 text-xs font-medium transition-colors cursor-pointer"
              >
                <span>Top</span>
                <ArrowUp size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
