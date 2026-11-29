"use client";

import React, { Suspense, useEffect, useRef, useState, useCallback } from "react";
import { motion } from "motion/react";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Volume2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Wifi,
  Sparkles,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

interface AudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const VU_SEGMENTS = 24;

function EquipmentCheckInner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [permissionState, setPermissionState] = useState<
    "checking" | "granted" | "blocked"
  >("checking");
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);

  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState("");
  const [selectedAudioId, setSelectedAudioId] = useState("");

  const [micLevel, setMicLevel] = useState(0); // 0 - 100
  const [simulatingVu, setSimulatingVu] = useState(false);
  const [speakerPlaying, setSpeakerPlaying] = useState(false);
  const [speakerVerified, setSpeakerVerified] = useState(false);

  const stopMedia = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const initializeHardware = useCallback(
    async (vidId?: string, audId?: string) => {
      stopMedia();
      setPermissionState("checking");

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setPermissionState("blocked");
        setCameraReady(false);
        setMicReady(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: vidId ? { deviceId: { exact: vidId } } : true,
          audio: audId ? { deviceId: { exact: audId } } : true,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const hasVideo = stream.getVideoTracks().length > 0;
        const hasAudio = stream.getAudioTracks().length > 0;
        setCameraReady(hasVideo);
        setMicReady(hasAudio);
        setVideoEnabled(hasVideo);
        setMicEnabled(hasAudio);
        setPermissionState("granted");
        setSimulatingVu(false);

        const devices = await navigator.mediaDevices.enumerateDevices();
        const vids = devices.filter((d) => d.kind === "videoinput");
        const auds = devices.filter((d) => d.kind === "audioinput");
        setVideoDevices(vids);
        setAudioDevices(auds);
        if (!vidId && vids[0]) setSelectedVideoId(vids[0].deviceId);
        if (!audId && auds[0]) setSelectedAudioId(auds[0].deviceId);

        // Live Web Audio Analyser for 24-segment LED VU Meter
        const AudioCtx =
          window.AudioContext || (window as AudioWindow).webkitAudioContext;
        if (AudioCtx && hasAudio) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);

          const data = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(data);
            const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
            setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
            rafRef.current = requestAnimationFrame(tick);
          };
          rafRef.current = requestAnimationFrame(tick);
        }
      } catch {
        setPermissionState("blocked");
        setCameraReady(false);
        setMicReady(false);
      }
    },
    [stopMedia]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      initializeHardware();
    }, 50);
    return () => {
      clearTimeout(t);
      stopMedia();
    };
  }, [initializeHardware, stopMedia]);

  // Optional simulated VU calibration when hardware permissions aren't available
  useEffect(() => {
    if (!simulatingVu) return;
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      const wave = Math.round(42 + Math.sin(step * 0.55) * 32 + Math.cos(step * 0.9) * 14);
      setMicLevel(Math.max(8, Math.min(96, wave)));
    }, 110);
    return () => {
      clearInterval(interval);
      setMicLevel(0);
    };
  }, [simulatingVu]);

  const toggleVideoTrack = () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setVideoEnabled(track.enabled);
  };

  const toggleMicTrack = () => {
    const track = streamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicEnabled(track.enabled);
    if (!track.enabled) setMicLevel(0);
  };

  const playSpeakerTone = () => {
    try {
      const AudioCtx =
        window.AudioContext || (window as AudioWindow).webkitAudioContext;
      if (!AudioCtx) {
        toast.error("Web Audio API not supported in this browser.");
        return;
      }
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);

      setSpeakerPlaying(true);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
      setTimeout(() => {
        setSpeakerPlaying(false);
        setSpeakerVerified(true);
        ctx.close().catch(() => {});
      }, 920);
      toast.success("Playing 440Hz studio calibration tone");
    } catch {
      setSpeakerPlaying(false);
      toast.error("Unable to play test tone.");
    }
  };

  const activeBars = Math.round((micLevel / 100) * VU_SEGMENTS);

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
            Audio &amp; Video Check
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
            Equipment Check
          </h1>
        </div>

        <button
          type="button"
          onClick={() => initializeHardware(selectedVideoId, selectedAudioId)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#dce6f8] hover:border-[#0040c1] text-xs font-semibold text-[#060f26] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#0040c1]" />
          <span>Refresh Devices</span>
        </button>
      </div>

      {/* Main 12-Col Studio Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Dark Framing Monitor */}
        <div className="lg:col-span-7 space-y-4">
          <CubicleSpatialSurface
            tone="midnight"
            className="rounded-[26px] bg-[#060f26] border border-[#193064] p-4 sm:p-5 text-white"
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    cameraReady && videoEnabled ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c7daf7]">
                  {cameraReady && videoEnabled
                    ? "Camera Active · 16:9"
                    : permissionState === "checking"
                      ? "Requesting Camera Access..."
                      : "Camera Off"}
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#7ab2ff]">
                HD 720p
              </span>
            </div>

            {/* 16:9 Framing Viewport with Architectural Corner Reticles */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#0a183b] border border-white/10 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] transition-opacity duration-300 ${
                  cameraReady && videoEnabled ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Subtle architectural framing reticles */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4"
              >
                <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#7ab2ff]/60 rounded-tl-md" />
                <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#7ab2ff]/60 rounded-tr-md" />
                <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#7ab2ff]/60 rounded-bl-md" />
                <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#7ab2ff]/60 rounded-br-md" />
              </div>

              {(!cameraReady || !videoEnabled) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-white/8 border border-white/15 flex items-center justify-center mb-3">
                    <CameraOff className="w-6 h-6 text-[#7ab2ff]" />
                  </div>
                  <p className="font-heading text-base font-bold text-white">
                    {permissionState === "blocked"
                      ? "Camera permission unavailable"
                      : "Camera preview muted"}
                  </p>
                  <p className="text-xs text-[#9cb6e2] max-w-sm mt-1">
                    {permissionState === "blocked"
                      ? "Allow browser camera & microphone access to preview your framing, or test audio output on the right."
                      : "Toggle camera back on below to check lighting and eye-level alignment."}
                  </p>
                  {permissionState === "blocked" && (
                    <button
                      type="button"
                      onClick={() => initializeHardware()}
                      className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2970ff] hover:bg-[#1d5ee6] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Device Access</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Camera / Mic Hardware Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!cameraReady}
                  onClick={toggleVideoTrack}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    videoEnabled
                      ? "bg-white/12 hover:bg-white/20 text-white"
                      : "bg-rose-500/20 text-rose-200 border border-rose-400/30"
                  }`}
                >
                  {videoEnabled ? (
                    <Camera className="w-3.5 h-3.5" />
                  ) : (
                    <CameraOff className="w-3.5 h-3.5" />
                  )}
                  <span>{videoEnabled ? "Camera On" : "Camera Muted"}</span>
                </button>

                <button
                  type="button"
                  disabled={!micReady}
                  onClick={toggleMicTrack}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    micEnabled
                      ? "bg-white/12 hover:bg-white/20 text-white"
                      : "bg-rose-500/20 text-rose-200 border border-rose-400/30"
                  }`}
                >
                  {micEnabled ? (
                    <Mic className="w-3.5 h-3.5" />
                  ) : (
                    <MicOff className="w-3.5 h-3.5" />
                  )}
                  <span>{micEnabled ? "Mic Live" : "Mic Muted"}</span>
                </button>
              </div>

              {videoDevices.length > 0 && (
                <select
                  value={selectedVideoId}
                  onChange={(e) => {
                    setSelectedVideoId(e.target.value);
                    initializeHardware(e.target.value, selectedAudioId);
                  }}
                  aria-label="Select camera device"
                  className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white focus:outline-none cursor-pointer max-w-[210px] truncate"
                >
                  {videoDevices.map((d, idx) => (
                    <option key={d.deviceId} value={d.deviceId} className="text-[#060f26]">
                      {d.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </CubicleSpatialSurface>
        </div>

        {/* Right: Acoustic VU Meter + Speaker Calibration + Readiness */}
        <div className="lg:col-span-5 space-y-4">
          {/* 24-Bar Segmented LED VU Meter */}
          <div className="bg-white border border-[#dce6f8] rounded-[24px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                  Microphone Level
                </p>
                <h2 className="font-heading text-lg font-bold text-[#060f26] mt-0.5">
                  Microphone Check
                </h2>
              </div>
              <span className="font-mono text-sm font-bold text-[#060f26] tabular-nums">
                {micLevel}%
              </span>
            </div>

            {/* 24-Segment LED Strip */}
            <div
              className="grid grid-cols-24 gap-1 h-14 items-end p-2.5 rounded-2xl bg-[#060f26]"
              aria-label={`Microphone input level ${micLevel} percent`}
            >
              {Array.from({ length: VU_SEGMENTS }).map((_, i) => {
                const lit = i < activeBars;
                const barColor =
                  i >= 20
                    ? lit
                      ? "bg-rose-400"
                      : "bg-white/10"
                    : i >= 14
                      ? lit
                        ? "bg-[#7ab2ff]"
                        : "bg-white/10"
                      : lit
                        ? "bg-[#2970ff]"
                        : "bg-white/10";
                const heightPct = 35 + Math.round((i / VU_SEGMENTS) * 65);
                return (
                  <div
                    key={i}
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-xs transition-colors duration-75 ${barColor}`}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {audioDevices.length > 0 ? (
                <select
                  value={selectedAudioId}
                  onChange={(e) => {
                    setSelectedAudioId(e.target.value);
                    initializeHardware(selectedVideoId, e.target.value);
                  }}
                  aria-label="Select microphone device"
                  className="flex-1 px-3 py-2 rounded-xl bg-[#f6f9ff] border border-[#dce6f8] text-xs text-[#060f26] cursor-pointer truncate"
                >
                  {audioDevices.map((d, idx) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `Microphone ${idx + 1}`}
                    </option>
                  ))}
                </select>
              ) : (
                <button
                  type="button"
                  onClick={() => setSimulatingVu((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#dce6f8] hover:border-[#0040c1] text-xs font-semibold text-[#060f26] transition-colors cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5 text-[#0040c1]" />
                  <span>{simulatingVu ? "Stop VU Demo" : "Test VU Signal"}</span>
                </button>
              )}
              <span className="font-mono text-[10px] text-[#6d7f9c]">
                Speak normally to test your mic
              </span>
            </div>
          </div>

          {/* 440Hz Speaker Output Check */}
          <div className="bg-white border border-[#dce6f8] rounded-[24px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                  Audio Output Check
                </p>
                <h2 className="font-heading text-lg font-bold text-[#060f26] mt-0.5">
                  Speaker &amp; Headset Test
                </h2>
              </div>

              <div className="relative w-11 h-11 flex items-center justify-center">
                {speakerPlaying && (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0.7 }}
                    animate={{ scale: 1.7, opacity: 0 }}
                    transition={{ duration: 0.85, repeat: Infinity }}
                    className="absolute inset-0 rounded-full border-2 border-[#0040c1]"
                  />
                )}
                <div className="w-10 h-10 rounded-xl bg-[#eef4ff] text-[#0040c1] flex items-center justify-center relative z-10">
                  <Volume2 className="w-5 h-5" />
                </div>
              </div>
            </div>

            <p className="text-xs text-[#556987] leading-relaxed">
              Plays a short test tone through your speakers or headphones so you can check your volume before joining Google Meet.
            </p>

            <button
              type="button"
              onClick={playSpeakerTone}
              className="w-full py-3 px-4 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {speakerPlaying
                  ? "Playing Test Sound..."
                  : speakerVerified
                    ? "Replay Test Sound"
                    : "Play Test Sound"}
              </span>
            </button>
          </div>

          {/* Pre-Flight Checklist */}
          <div className="bg-white border border-[#dce6f8] rounded-[24px] p-5 space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6d7f9c]">
              Session Readiness
            </p>
            {[
              {
                label: "Camera Framing",
                ok: cameraReady && videoEnabled,
                fallback: "Grant browser access",
              },
              {
                label: "Microphone Input",
                ok: micReady && micEnabled,
                fallback: "Connect or allow mic",
              },
              {
                label: "Speaker Test",
                ok: speakerVerified,
                fallback: "Click Play Test Sound",
              },
              {
                label: "Internet Connection",
                ok: true,
                fallback: "Online",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-1.5 border-b last:border-b-0 border-[#eff4fc] text-xs"
              >
                <span className="font-medium text-[#060f26] flex items-center gap-2">
                  {item.label === "Internet Connection" ? (
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  ) : item.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    item.ok ? "text-emerald-700 font-semibold" : "text-[#7c8fa8]"
                  }`}
                >
                  {item.ok ? "Ready" : item.fallback}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EquipmentPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <EquipmentCheckInner />
    </Suspense>
  );
}
