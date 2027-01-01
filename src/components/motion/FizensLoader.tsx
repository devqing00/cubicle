"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type LoaderPhase = "visible" | "exiting" | "hidden";
type LoaderMode = "initial" | "route";

const INITIAL_HOLD_MS = 1050;
const ROUTE_MIN_HOLD_MS = 700;
const ROUTE_PROGRAMMATIC_HOLD_MS = 740;
const SAFETY_HOLD_MS = 2500;
const EXIT_DURATION_MS = 360;

/**
 * Single global branded preloader & inter-page transition overlay.
 * - `isOverlayActiveRef` guarantees the logo + blur-in wordmark NEVER re-animates twice
 *   when transitioning between pages (e.g. click start -> pathname change -> redirect).
 */
export default function FizensLoader() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<LoaderPhase>("visible");
  const [mode, setMode] = useState<LoaderMode>("initial");
  const [runId, setRunId] = useState(0);

  const isOverlayActiveRef = useRef(true);
  const lastPathRef = useRef(pathname);
  const clickStartRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleExit = useCallback(
    (holdMs: number) => {
      clearTimers();
      exitTimerRef.current = window.setTimeout(() => {
        setPhase("exiting");
        hideTimerRef.current = window.setTimeout(() => {
          isOverlayActiveRef.current = false;
          setPhase("hidden");
        }, EXIT_DURATION_MS);
      }, holdMs);
    },
    [clearTimers]
  );

  // Initial preloader (Strict-Mode-safe: re-arms cleanly on double invoke)
  useEffect(() => {
    isOverlayActiveRef.current = true;
    scheduleExit(INITIAL_HOLD_MS);
    return clearTimers;
  }, [scheduleExit, clearTimers]);

  // Intercept internal link clicks so the transition plays immediately and ONLY once
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;
      if (
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }
      if (anchor.hasAttribute("download")) return;

      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      clickStartRef.current = Date.now();
      if (!isOverlayActiveRef.current) {
        isOverlayActiveRef.current = true;
        setMode("route");
        setRunId((id) => id + 1);
        setPhase("visible");
      }
      scheduleExit(SAFETY_HOLD_MS);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [scheduleExit]);

  // Complete active transition or play once for back/forward & router.push
  useEffect(() => {
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;

    if (isOverlayActiveRef.current) {
      const startedAt = clickStartRef.current;
      clickStartRef.current = null;
      const elapsed = startedAt ? Date.now() - startedAt : 0;
      const remaining = Math.max(0, ROUTE_MIN_HOLD_MS - elapsed);
      scheduleExit(remaining);
      return;
    }

    clickStartRef.current = null;
    isOverlayActiveRef.current = true;
    setMode("route");
    setRunId((id) => id + 1);
    setPhase("visible");
    scheduleExit(ROUTE_PROGRAMMATIC_HOLD_MS);
  }, [pathname, scheduleExit]);

  if (phase === "hidden") return null;

  const overlayClass =
    phase === "exiting"
      ? "cubicle-overlay-exit pointer-events-none"
      : mode === "route"
        ? "cubicle-overlay-enter"
        : "";

  return (
    <div
      key={runId}
      aria-hidden="true"
      className={`fixed inset-0 z-[10000] cubicle-loader-bg flex items-center justify-center select-none ${overlayClass}`}
    >
      <div className="flex flex-col items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cubicle-logo.png"
          alt=""
          width={72}
          height={72}
          className="cubicle-logo-anim w-[72px] h-[72px] object-contain"
          fetchPriority="high"
          decoding="sync"
        />

        <span className="cubicle-name-blur font-heading text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white leading-none">
          Cubicle
        </span>
      </div>
    </div>
  );
}
