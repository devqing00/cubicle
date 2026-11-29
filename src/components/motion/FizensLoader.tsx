"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Single pure-CSS GPU-composited Fizens Cobalt Brand Curtain:
 * Clean mesh-masked cobalt architectural stage with an unboxed pure white Cubicle mark
 * that blur-fades in first, followed by the Cubicle wordmark, then lifts cleanly upward.
 */
export default function FizensLoader() {
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, 2050);
    return () => window.clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          setMounted(false);
        }
      }}
      className="fizens-loader-curtain fixed inset-0 z-[100] fizens-cobalt-grid-bg flex items-center justify-center pointer-events-none select-none"
    >
      <div className="flex items-center gap-4">
        <div className="fizens-loader-logo flex items-center justify-center">
          <Image
            src="/images/cubicle_logo_white.png"
            alt=""
            width={40}
            height={42}
            style={{ width: "40px", height: "42px" }}
            className="object-contain"
            priority
          />
        </div>

        <span className="fizens-loader-text font-heading text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-white">
          Cubicle
        </span>
      </div>
    </div>
  );
}
