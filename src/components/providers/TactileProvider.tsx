"use client";

import React from "react";
import { MotionConfig } from "motion/react";
import { useJellyButtons } from "@/hooks/useJellyButtons";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export default function TactileProvider({ children }: { children: React.ReactNode }) {
  useJellyButtons();
  useSmoothScroll();
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
