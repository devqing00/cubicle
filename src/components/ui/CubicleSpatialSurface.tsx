"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

interface CubicleSpatialSurfaceProps {
  children: React.ReactNode;
  className?: string;
  tone?: "midnight" | "cobalt" | "ice";
  enableTilt?: boolean;
  apertureRadius?: number;
}

/**
 * Shared borderless architectural surface that echoes the Cubicle cubicle-grid
 * cursor reveal: moving a pointer across the surface softly illuminates a
 * precision cubicle blueprint grid strictly inside a smooth radial aperture
 * (zero rectangular edges) with optional physical 3D tilt.
 */
export function CubicleSpatialSurface({
  children,
  className = "",
  tone = "midnight",
  enableTilt = false,
  apertureRadius = 260,
}: CubicleSpatialSurfaceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(-999);
  const rawY = useMotionValue(-999);
  const rawOpacity = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 260, damping: 30, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 260, damping: 30, mass: 0.4 });
  const smoothOpacity = useSpring(rawOpacity, { stiffness: 220, damping: 28 });
  const smoothRotateX = useSpring(rawRotateX, { stiffness: 200, damping: 26 });
  const smoothRotateY = useSpring(rawRotateY, { stiffness: 200, damping: 26 });

  const apertureMask = useMotionTemplate`radial-gradient(${apertureRadius}px circle at ${smoothX}px ${smoothY}px, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.42) 48%, rgba(0,0,0,0) 82%)`;
  const auraGlow = useMotionTemplate`radial-gradient(${apertureRadius * 1.15}px circle at ${smoothX}px ${smoothY}px, ${
    tone === "ice"
      ? "rgba(0, 64, 193, 0.09)"
      : tone === "cobalt"
        ? "rgba(122, 178, 255, 0.24)"
        : "rgba(41, 112, 255, 0.26)"
  } 0%, rgba(41, 112, 255, 0) 74%)`;

  const gridStroke =
    tone === "ice"
      ? "rgba(0, 64, 193, 0.16)"
      : tone === "cobalt"
        ? "rgba(255, 255, 255, 0.26)"
        : "rgba(122, 178, 255, 0.24)";

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rawX.set(x);
    rawY.set(y);
    rawOpacity.set(1);

    if (enableTilt) {
      const nx = (x / rect.width - 0.5) * 2;
      const ny = (y / rect.height - 0.5) * 2;
      rawRotateY.set(nx * 2.8);
      rawRotateX.set(-ny * 2.4);
    }
  };

  const handlePointerLeave = () => {
    rawOpacity.set(0);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        enableTilt && !prefersReducedMotion
          ? {
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
            }
          : undefined
      }
      className={`relative overflow-hidden ${className}`}
    >
      {/* Borderless soft radial ambient bloom */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: smoothOpacity,
          backgroundImage: auraGlow,
        }}
      />

      {/* Precision Cubicle blueprint cells revealed ONLY under pointer aperture */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: smoothOpacity,
          backgroundImage: `linear-gradient(to right, ${gridStroke} 1px, transparent 1px), linear-gradient(to bottom, ${gridStroke} 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
          WebkitMaskImage: apertureMask,
          maskImage: apertureMask,
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
