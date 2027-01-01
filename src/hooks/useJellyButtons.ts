"use client";

import { useEffect, useRef } from "react";

/**
 * Lightweight tactile button feedback using the native Web Animations API
 * (zero GSAP dependency in the global root bundle) + soft Web Audio pop.
 */
export function useJellyButtons() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSoundTime = useRef(0);

  useEffect(() => {
    const initAudio = () => {
      if (!audioCtxRef.current) {
        try {
          const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          if (AudioContextClass) {
            audioCtxRef.current = new AudioContextClass();
          }
        } catch {}
      }
    };

    window.addEventListener("pointerdown", initAudio, { once: true, passive: true });
    return () => window.removeEventListener("pointerdown", initAudio);
  }, []);

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const playPop = () => {
      try {
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        if (ctx.state === "suspended") {
          void ctx.resume();
        }
        const now = ctx.currentTime;
        if (now - lastSoundTime.current < 0.05) return;
        lastSoundTime.current = now;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
      } catch {}
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        "button, [role='button'], .tactile-btn, a.tactile-btn, .btn-tactile-primary, a.btn-tactile-primary, .btn-tactile-secondary, a.btn-tactile-secondary, .btn-tactile-dark, a.btn-tactile-dark, [data-tactile='true']"
      ) as HTMLElement | null;

      if (!target) return;
      if (
        target.hasAttribute("disabled") ||
        target.getAttribute("aria-disabled") === "true" ||
        target.classList.contains("no-jelly")
      ) {
        return;
      }

      playPop();

      if (reducedMotion || typeof target.animate !== "function") return;

      target.animate(
        [
          { transform: "scale3d(1, 1, 1)" },
          { transform: "scale3d(1.045, 0.955, 1)", offset: 0.3 },
          { transform: "scale3d(0.985, 1.02, 1)", offset: 0.65 },
          { transform: "scale3d(1, 1, 1)" },
        ],
        {
          duration: 220,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        }
      );
    };

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);
}

export default useJellyButtons;
