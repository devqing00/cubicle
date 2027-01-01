"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const DASHBOARD_PREFIXES = ["/dashboard", "/admin", "/tutor"];

export function useSmoothScroll() {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix)
  );
  const lenisRef = useRef<Lenis | null>(null);

  // Create Lenis once per marketing/dashboard boundary and lockstep-sync it with GSAP ScrollTrigger
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isDashboard) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.1,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      anchors: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isDashboard]);

  // Reset scroll cleanly on route changes without destroying the Lenis instance
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    const id = requestAnimationFrame(() => {
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);
}
