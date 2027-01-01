"use client";

import React, { useRef } from "react";

interface CubicleSpatialSurfaceProps {
  children: React.ReactNode;
  className?: string;
  tone?: "midnight" | "cobalt" | "ice";
  enableTilt?: boolean;
  apertureRadius?: number;
}

/**
 * High-performance spatial surface using CSS custom properties updated via rAF
 * on pointermove (zero idle Framer Motion spring loops on cards).
 */
export function CubicleSpatialSurface({
  children,
  className = "",
  tone = "midnight",
  enableTilt = false,
  apertureRadius = 260,
}: CubicleSpatialSurfaceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const latestRef = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);

  const glowColor =
    tone === "ice"
      ? "rgba(0, 64, 193, 0.09)"
      : tone === "cobalt"
        ? "rgba(122, 178, 255, 0.24)"
        : "rgba(41, 112, 255, 0.26)";

  const gridStroke =
    tone === "ice"
      ? "rgba(0, 64, 193, 0.16)"
      : tone === "cobalt"
        ? "rgba(255, 255, 255, 0.26)"
        : "rgba(122, 178, 255, 0.24)";

  const flush = () => {
    rafRef.current = null;
    const el = containerRef.current;
    const data = latestRef.current;
    if (!el || !data) return;

    el.style.setProperty("--mx", `${data.x}px`);
    el.style.setProperty("--my", `${data.y}px`);
    if (enableTilt) {
      el.style.transform = `perspective(1100px) rotateX(${data.rx}deg) rotateY(${data.ry}deg)`;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;

    latestRef.current = {
      x,
      y,
      rx: enableTilt ? -ny * 2.2 : 0,
      ry: enableTilt ? nx * 2.6 : 0,
    };

    el.style.setProperty("--op", "1");
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flush);
    }
  };

  const handlePointerLeave = () => {
    const el = containerRef.current;
    if (!el) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    el.style.setProperty("--op", "0");
    if (enableTilt) {
      el.style.transform = "";
    }
  };

  const maskValue = `radial-gradient(${apertureRadius}px circle at var(--mx, -999px) var(--my, -999px), rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.42) 48%, rgba(0,0,0,0) 82%)`;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          "--mx": "-999px",
          "--my": "-999px",
          "--op": "0",
          transition: enableTilt
            ? "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)"
            : undefined,
        } as React.CSSProperties
      }
      className={`relative overflow-hidden ${className}`}
    >
      {/* Borderless soft radial ambient bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: "var(--op)",
          backgroundImage: `radial-gradient(${Math.round(
            apertureRadius * 1.15
          )}px circle at var(--mx) var(--my), ${glowColor} 0%, rgba(41, 112, 255, 0) 74%)`,
        }}
      />

      {/* Precision Cubicle blueprint cells revealed ONLY under pointer aperture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: "var(--op)",
          backgroundImage: `linear-gradient(to right, ${gridStroke} 1px, transparent 1px), linear-gradient(to bottom, ${gridStroke} 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
          WebkitMaskImage: maskValue,
          maskImage: maskValue,
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
