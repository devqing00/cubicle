"use client";

import React, { Suspense, useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Globe,
  MessageSquare,
  Sparkles,
  Video,
  ExternalLink,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";
import NativeScheduler, { SelectedSlotPayload } from "@/components/booking/NativeScheduler";
import { getUserLocalTimeZone } from "@/lib/timezone";
import { getOrCreateDeviceFingerprint } from "@/lib/device-fingerprint";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

interface BookingResult {
  reference: string;
  tier: "trial" | "standard" | "intensive";
  scheduledDate: string;
  scheduledTime: string;
  formattedSchedule: string;
  meetLink: string;
  meetingCode?: string;
  status: "confirmed" | "paid" | "pending_payment";
}

interface TierOption {
  id: "trial" | "standard" | "intensive";
  code: string;
  name: string;
  duration: string;
  price: string;
  subtitle: string;
  highlights: string[];
  featured?: boolean;
}

const TIERS: TierOption[] = [
  {
    id: "trial",
    code: "01 · FIRST LESSON",
    name: "Free Trial",
    duration: "30 minutes",
    price: "₦0",
    subtitle: "Spoken level check & personalized study plan. First session only.",
    highlights: [
      "Live spoken level evaluation",
      "Pronunciation & pacing baseline",
      "Personal 8-week study plan",
    ],
  },
  {
    id: "standard",
    code: "02 · 60-MIN LESSON",
    name: "Standard 60m",
    duration: "60 minutes",
    price: "₦15,000",
    subtitle: "Structured 1-on-1 conversation built for steady weekly fluency gains.",
    highlights: [
      "Full 60-minute private speaking lesson",
      "Real-time grammar & pronunciation notes",
      "Session recording & study exercises",
    ],
  },
  {
    id: "intensive",
    code: "03 · 90-MIN LESSON",
    name: "Intensive 90m",
    duration: "90 minutes",
    price: "₦25,000",
    subtitle: "Deep-dive exam prep, workplace roleplay, or rapid relocation practice.",
    highlights: [
      "90-minute intensive speaking practice",
      "DELF / IELTS / workplace interview prep",
      "Detailed tutor feedback & recording",
    ],
    featured: true,
  },
];

function BookingPageInner() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const previewRole = searchParams.get("preview");
  const isPreview = !user && (previewRole === "student" || previewRole === "tutor");

  const [selectedTier, setSelectedTier] = useState<"trial" | "standard" | "intensive" | null>(null);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const [bookingStatus, setBookingStatus] = useState<
    "tier_selection" | "calendar" | "confirmation"
  >("tier_selection");
  const [hasClaimedTrial, setHasClaimedTrial] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const localTz = useMemo(() => getUserLocalTimeZone(), []);
  const previewQuery = isPreview ? `?preview=${previewRole}` : "";

  useEffect(() => {
    if (isPreview) return;
    if (!loading) {
      if (!user) {
        router.push("/login?redirect=/dashboard/book");
      } else if (userData?.role === "tutor") {
        toast.error("Tutors cannot book sessions for themselves. Redirecting to tutor overview.");
        router.replace("/dashboard");
      } else if (userData && !userData.onboardingComplete) {
        router.push("/onboarding");
      }
    }
  }, [user, userData, loading, router, isPreview]);

  // Check if student already claimed a trial session
  useEffect(() => {
    if (isPreview || !user || !db) return;
    let active = true;
    const checkTrialStatus = async () => {
      try {
        const q = query(
          collection(db, "bookings"),
          where("studentId", "==", user.uid)
        );
        const snapshot = await getDocs(q);
        const docs = snapshot.docs.map((d) => d.data());
        if (active && docs.some((d) => d.tier === "trial")) {
          setHasClaimedTrial(true);
        }
      } catch (error) {
        console.error("Error checking trial eligibility:", error);
      }
    };
    checkTrialStatus();
    return () => {
      active = false;
    };
  }, [user, isPreview]);

  const handleSlotConfirmed = async (slot: SelectedSlotPayload) => {
    if (!selectedTier) return;

    if (isPreview) {
      setIsSubmitting(true);
      await new Promise((r) => setTimeout(r, 350));
      const code = `cub-${selectedTier.slice(0, 3)}-${slot.time.replace(":", "")}`;
      setBookingResult({
        reference: `CUB-${Math.floor(8600 + (slot.date.charCodeAt(slot.date.length - 1) % 300))}`,
        tier: selectedTier,
        scheduledDate: slot.date,
        scheduledTime: slot.time,
        formattedSchedule: slot.formattedDate,
        meetLink: `https://meet.google.com/${code}`,
        meetingCode: code,
        status: selectedTier === "trial" ? "confirmed" : "pending_payment",
      });
      setBookingStatus("confirmation");
      setIsSubmitting(false);
      toast.success(`Session reserved for ${slot.formattedDate}`);
      return;
    }

    if (!user) return;
    setIsSubmitting(true);

    try {
      const studentName =
        userData?.displayName || userData?.fullName || user.displayName || "Student";
      const studentEmail = user.email || "";

      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-device-fingerprint": getOrCreateDeviceFingerprint(),
        },
        body: JSON.stringify({
          studentId: user.uid,
          studentName,
          studentEmail,
          tier: selectedTier,
          scheduledDate: slot.date,
          scheduledTime: slot.time,
          formattedSchedule: slot.formattedDate,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          deviceId: getOrCreateDeviceFingerprint(),
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to create booking");
      }

      const resultData: BookingResult = {
        reference: data.reference,
        tier: selectedTier,
        scheduledDate: slot.date,
        scheduledTime: slot.time,
        formattedSchedule: slot.formattedDate,
        meetLink: data.meetLink,
        status: data.status,
      };

      if (selectedTier === "trial") {
        setBookingResult(resultData);
        setBookingStatus("confirmation");
        toast.success("Free trial booked successfully!");
      } else {
        try {
          const payRes = await fetch("/api/bachs/initialize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId: data.id }),
          });

          const payData = await payRes.json();
          if (payData.authorization_url) {
            window.location.href = payData.authorization_url;
            return;
          }
        } catch (e) {
          console.warn("Bachs initialize skipped, showing confirmation:", e);
        }

        setBookingResult(resultData);
        setBookingStatus("confirmation");
        toast.success(`Lesson reserved for ${slot.formattedDate}!`);
      }
    } catch (error: unknown) {
      console.error("Failed to create booking", error);
      const msg = error instanceof Error ? error.message : "Failed to reserve session";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isPreview && (loading || !user || !userData)) {
    return (
      <div className="py-24 flex items-center justify-center text-[#556987]">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Preparing booking studio...</span>
        </div>
      </div>
    );
  }

  const tutorWhatsAppNumber = (
    process.env.NEXT_PUBLIC_TUTOR_WHATSAPP || "2348000000000"
  ).replace(/[^0-9]/g, "");

  const steps = [
    { key: "tier_selection", num: "01", label: "Lesson Type" },
    { key: "calendar", num: "02", label: "Date & Time" },
    { key: "confirmation", num: "03", label: "Confirmation" },
  ] as const;

  const activeStepIndex = steps.findIndex((s) => s.key === bookingStatus);

  return (
    <div className="max-w-6xl mx-auto w-full space-y-8 pb-12">
      {/* Top Breadcrumb + Studio Progress Rail */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#e2eaf7]">
        <Link
          href={`/dashboard${previewQuery}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#556987] hover:text-[#0040c1] transition-colors group w-fit"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Overview</span>
        </Link>

        {/* Architectural 3-step stepper */}
        <ol className="flex items-center gap-2 sm:gap-4" aria-label="Booking progress">
          {steps.map((step, idx) => {
            const isDone = idx < activeStepIndex;
            const isCurrent = idx === activeStepIndex;
            return (
              <li key={step.key} className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center transition-colors ${
                    isDone
                      ? "bg-[#0040c1] text-white"
                      : isCurrent
                        ? "bg-[#060f26] text-white"
                        : "bg-[#eaf0fb] text-[#7c8fa8]"
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : step.num}
                </div>
                <span
                  className={`text-xs font-medium ${
                    isCurrent
                      ? "text-[#060f26] font-semibold"
                      : isDone
                        ? "text-[#0040c1]"
                        : "text-[#8a9cb5]"
                  }`}
                >
                  {step.label}
                </span>
                {idx < steps.length - 1 && (
                  <span className="hidden sm:block w-8 h-px bg-[#dce6f8] ml-1" />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step 1: Tier Selection */}
      {bookingStatus === "tier_selection" && (
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#0040c1] mb-2">
                Step 1 · Choose Lesson Type
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
                Choose your lesson format
              </h1>
              <p className="text-sm text-[#556987] mt-2 max-w-2xl">
                Every booking includes a private Google Meet link synced directly with your tutor&apos;s live availability.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-[#556987] bg-white border border-[#dce6f8] rounded-xl px-3.5 py-2.5 self-start lg:self-auto">
              <Globe className="w-3.5 h-3.5 text-[#0040c1]" />
              <span>WAT (Africa/Lagos)</span>
              <span className="text-[#9bb0cc]">·</span>
              <span>Local: {localTz}</span>
            </div>
          </div>

          {/* 3-Card Bespoke Tier Deck */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {TIERS.map((tier) => {
              const isDisabled = tier.id === "trial" && hasClaimedTrial;

              if (tier.featured) {
                return (
                  <CubicleSpatialSurface
                    key={tier.id}
                    tone="midnight"
                    enableTilt
                    className="rounded-[26px] bg-[#060f26] border border-[#193064] text-white"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTier(tier.id);
                        setBookingStatus("calendar");
                      }}
                      className="w-full h-full p-7 text-left flex flex-col justify-between gap-6 cursor-pointer group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <span className="font-mono text-[11px] tracking-[0.18em] text-[#7ab2ff]">
                            {tier.code}
                          </span>
                          <Sparkles className="w-4 h-4 text-[#7ab2ff]" />
                        </div>

                        <h2 className="font-heading text-2xl font-bold text-white">
                          {tier.name}
                        </h2>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="font-heading text-4xl font-bold tracking-tight text-white tabular-nums">
                            {tier.price}
                          </span>
                          <span className="font-mono text-xs text-[#9cb6e2]">
                            / {tier.duration}
                          </span>
                        </div>
                        <p className="text-xs text-[#b5c9eb] leading-relaxed mt-3">
                          {tier.subtitle}
                        </p>

                        <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                          {tier.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-xs text-white/90"
                            >
                              <Check className="w-3.5 h-3.5 text-[#7ab2ff] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">
                          Select Intensive 90m
                        </span>
                        <span className="w-8 h-8 rounded-xl bg-[#2970ff] text-white flex items-center justify-center group-hover:translate-x-1 transition-transform">
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  </CubicleSpatialSurface>
                );
              }

              return (
                <motion.button
                  key={tier.id}
                  type="button"
                  disabled={isDisabled}
                  whileHover={!isDisabled ? { y: -3 } : undefined}
                  whileTap={!isDisabled ? { scale: 0.99 } : undefined}
                  onClick={() => {
                    if (isDisabled) return;
                    setSelectedTier(tier.id);
                    setBookingStatus("calendar");
                  }}
                  className={`rounded-[26px] bg-white border p-7 text-left flex flex-col justify-between gap-6 transition-colors ${
                    isDisabled
                      ? "border-[#e6edf7] opacity-55 cursor-not-allowed"
                      : "border-[#dce6f8] hover:border-[#0040c1] cursor-pointer group"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-mono text-[11px] tracking-[0.18em] text-[#0040c1]">
                        {isDisabled ? "CLAIMED" : tier.code}
                      </span>
                      <Clock className="w-4 h-4 text-[#7c8fa8] group-hover:text-[#0040c1] transition-colors" />
                    </div>

                    <h2 className="font-heading text-2xl font-bold text-[#060f26]">
                      {tier.name}
                    </h2>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="font-heading text-4xl font-bold tracking-tight text-[#060f26] tabular-nums">
                        {tier.price}
                      </span>
                      <span className="font-mono text-xs text-[#6d7f9c]">
                        / {tier.duration}
                      </span>
                    </div>
                    <p className="text-xs text-[#556987] leading-relaxed mt-3">
                      {tier.subtitle}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-[#ebf1fb] pt-5">
                      {tier.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs text-[#2b3c57]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#0040c1] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#ebf1fb] flex items-center justify-between">
                    <span
                      className={`text-xs font-semibold ${
                        isDisabled ? "text-[#95a5bd]" : "text-[#0040c1]"
                      }`}
                    >
                      {isDisabled ? "Trial Already Used" : `Select ${tier.name}`}
                    </span>
                    {!isDisabled && (
                      <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#0040c1] flex items-center justify-center group-hover:bg-[#0040c1] group-hover:text-white group-hover:translate-x-1 transition-all">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Guarantee Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {[
              {
                icon: Video,
                title: "Instant Google Meet Link",
                body: "Your private Google Meet URL is created as soon as you confirm.",
              },
              {
                icon: ShieldCheck,
                title: "24-Hour Free Reschedule",
                body: "Plans change? Move your lesson from Schedule up to 24 hours ahead.",
              },
              {
                icon: CalendarCheck,
                title: "Live Schedule Availability",
                body: "Real-time availability reflects your tutor's open teaching hours.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#e3ecfb] rounded-2xl p-4 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#f1f6ff] text-[#0040c1] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-heading text-xs font-bold text-[#060f26]">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#6d7f9c] leading-relaxed mt-0.5">
                      {item.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Native Calendar Date/Time Picker */}
      {bookingStatus === "calendar" && selectedTier && (
        <NativeScheduler
          selectedTier={selectedTier}
          onSelectSlot={handleSlotConfirmed}
          onBack={() => setBookingStatus("tier_selection")}
          loading={isSubmitting}
          previewMode={isPreview}
        />
      )}

      {/* Step 3: Midnight Architectural Boarding Pass Confirmation */}
      {bookingStatus === "confirmation" && bookingResult && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <CubicleSpatialSurface
            tone="midnight"
            enableTilt
            className="rounded-[28px] bg-[#060f26] border border-[#193064] text-white p-7 sm:p-10"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#2970ff] text-white flex items-center justify-center shrink-0">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                    Booking Confirmed
                  </p>
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                    You&apos;re officially scheduled
                  </h2>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8ba7d6]">
                  Reference
                </p>
                <p className="font-mono text-lg font-bold text-white tabular-nums">
                  {bookingResult.reference}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-white/10">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8ba7d6]">
                  Scheduled Slot
                </p>
                <p className="font-heading text-base font-bold text-white mt-1">
                  {bookingResult.formattedSchedule}
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8ba7d6]">
                  Session Tier
                </p>
                <p className="font-heading text-base font-bold text-white capitalize mt-1">
                  {bookingResult.tier} Lesson
                </p>
              </div>

              <div className="sm:col-span-2 rounded-2xl bg-white/5 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8ba7d6]">
                    Meeting Room Code &amp; URL
                  </p>
                  <a
                    href={bookingResult.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-[#7ab2ff] hover:underline break-all mt-1 block"
                  >
                    {bookingResult.meetLink}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const code =
                      bookingResult.meetingCode ||
                      bookingResult.meetLink.split("/").pop() ||
                      "";
                    navigator.clipboard.writeText(code);
                    toast.success(`Meeting code "${code}" copied!`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono font-semibold text-white transition-colors shrink-0 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>
                    {bookingResult.meetingCode ||
                      bookingResult.meetLink.split("/").pop()}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6">
              <a
                href={bookingResult.meetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-5 rounded-xl bg-[#2970ff] hover:bg-[#1d5ee6] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Video className="w-4 h-4" />
                <span>
                  {bookingResult.meetLink.includes("meet.google.com")
                    ? "Open Google Meet Room"
                    : "Join Video Room"}
                </span>
              </a>

              <Link
                href={`/dashboard/chat${previewQuery}`}
                className="py-3.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Message Your Tutor</span>
              </Link>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8ba7d6]">
              <Link
                href={`/dashboard/schedule${previewQuery}`}
                className="text-white hover:text-[#7ab2ff] font-medium transition-colors"
              >
                View all bookings in Schedule →
              </Link>
              <a
                href={`https://wa.me/${tutorWhatsAppNumber}?text=${encodeURIComponent(
                  `Hi, I have a question about my booking ${bookingResult.reference} (${bookingResult.formattedSchedule})`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#7ab2ff] hover:text-white font-medium inline-flex items-center gap-1 transition-colors"
              >
                <span>WhatsApp Tutor Directly</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </CubicleSpatialSurface>
        </motion.div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center text-[#556987]">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <BookingPageInner />
    </Suspense>
  );
}
