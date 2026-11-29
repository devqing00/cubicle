"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  MessageSquare,
  SlidersHorizontal,
  Star,
  Video,
} from "lucide-react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { toast } from "sonner";
import type { UserData } from "@/lib/AuthContext";
import { db } from "@/lib/firebase";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FeedbackModal from "@/components/ui/FeedbackModal";
import EquipmentTestModal from "./EquipmentTestModal";
import { SpeakingVelocityGraph } from "./viz/SpeakingVelocityGraph";
import { FluencySpectrumCard } from "./viz/FluencySpectrumCard";
import {
  buildStudentSpeakingSeries,
  computeStudentFluencyProfile,
  computeStudentMetrics,
  createDemoStudentBookings,
  formatTierLabel,
  type DashboardBooking,
} from "@/lib/dashboard-analytics";

export type Booking = DashboardBooking;

type SessionFilter = "all" | "confirmed" | "pending";

interface StudentDashboardProps {
  userData: UserData;
  previewMode?: boolean;
}

export default function StudentDashboard({
  userData,
  previewMode = false,
}: StudentDashboardProps) {
  const [bookings, setBookings] = useState<Booking[]>(() =>
    previewMode ? createDemoStudentBookings() : []
  );
  const [loading, setLoading] = useState(!previewMode);
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>("all");
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(
    null
  );
  const [modalBookingToCancel, setModalBookingToCancel] =
    useState<Booking | null>(null);
  const [feedbackBooking, setFeedbackBooking] = useState<Booking | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Real-time Firestore listener (skipped only in explicit ?preview=student mode)
  useEffect(() => {
    if (previewMode || !db) return;

    const q = query(
      collection(db, "bookings"),
      where("studentId", "==", userData.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedBookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Booking[];

        fetchedBookings.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        setBookings(fetchedBookings);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching bookings:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userData.uid, previewMode]);

  const handlePayment = async (bookingId: string) => {
    if (previewMode) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: "paid",
                meetLink: "https://meet.google.com/cub-paid-room",
              }
            : b
        )
      );
      toast.success("Preview payment settled — Google Meet room unlocked.");
      return;
    }

    setPayingBookingId(bookingId);
    try {
      let response = await fetch("/api/bachs/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });

      if (!response.ok) {
        const fallbackRes = await fetch("/api/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId }),
        });
        if (fallbackRes.ok) {
          response = fallbackRes;
        }
      }

      const data = await response.json();
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        toast.error(data.error || "Failed to initialize payment");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while initializing payment.");
    } finally {
      setPayingBookingId(null);
    }
  };

  const confirmCancel = async () => {
    if (!modalBookingToCancel) return;

    if (previewMode) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === modalBookingToCancel.id ? { ...b, status: "cancelled" } : b
        )
      );
      toast.success("Booking cancelled in preview.");
      setModalBookingToCancel(null);
      return;
    }

    setCancellingBookingId(modalBookingToCancel.id);
    try {
      const res = await fetch(
        `/api/student/bookings/${modalBookingToCancel.id}/cancel`,
        { method: "DELETE" }
      );
      if (res.ok) {
        toast.success("Booking cancelled successfully.");
        setModalBookingToCancel(null);
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to cancel booking.");
      }
    } catch (e) {
      console.error(e);
      toast.error("An error occurred while cancelling.");
    } finally {
      setCancellingBookingId(null);
    }
  };

  const handleCopyCode = (meetLink: string, reference: string) => {
    const code = meetLink.split("/").pop() || reference;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(true);
    toast.success(`Meeting code "${code}" copied.`);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const activeBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status !== "completed" && b.status !== "cancelled"
      ),
    [bookings]
  );

  const filteredActiveBookings = useMemo(() => {
    if (sessionFilter === "confirmed") {
      return activeBookings.filter(
        (b) => b.status === "confirmed" || b.status === "paid"
      );
    }
    if (sessionFilter === "pending") {
      return activeBookings.filter(
        (b) => b.status === "pending_payment" || b.status === "pending_wa"
      );
    }
    return activeBookings;
  }, [activeBookings, sessionFilter]);

  const nextLesson = useMemo(() => {
    const ready = activeBookings
      .filter((b) => b.status === "confirmed" || b.status === "paid")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    return ready[0] || activeBookings[0] || null;
  }, [activeBookings]);

  const pastLessons = useMemo(
    () =>
      bookings
        .filter((b) => b.status === "completed" || b.status === "cancelled")
        .slice(0, 4),
    [bookings]
  );

  const pendingPaymentBooking = useMemo(
    () => bookings.find((b) => b.status === "pending_payment") || null,
    [bookings]
  );

  const metrics = useMemo(
    () => computeStudentMetrics(bookings, userData),
    [bookings, userData]
  );

  const series7d = useMemo(
    () => buildStudentSpeakingSeries(bookings, "7d"),
    [bookings]
  );

  const series30d = useMemo(
    () => buildStudentSpeakingSeries(bookings, "30d"),
    [bookings]
  );

  const fluencyProfile = useMemo(
    () =>
      computeStudentFluencyProfile(
        bookings,
        userData.level || userData.experienceLevel
      ),
    [bookings, userData.level, userData.experienceLevel]
  );

  const tutorWhatsApp = (
    process.env.NEXT_PUBLIC_TUTOR_WHATSAPP || "2348000000000"
  ).replace(/[^0-9]/g, "");

  const firstName =
    userData.firstName ||
    (userData.displayName || userData.fullName || "Student").split(" ")[0];

  return (
    <div className="space-y-6 font-body">
      {/* Pending Payment Architectural Action Strip */}
      {pendingPaymentBooking && (
        <div className="rounded-[22px] border border-amber-300/80 bg-amber-50/80 px-5 py-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-900">
                Payment Required · Ref {pendingPaymentBooking.reference}
              </p>
              <p className="font-heading text-sm sm:text-base font-bold text-[#060f26] mt-0.5">
                Confirm your {formatTierLabel(pendingPaymentBooking.tier)} —{" "}
                {pendingPaymentBooking.formattedSchedule ||
                  pendingPaymentBooking.scheduledDate ||
                  "Upcoming"}
              </p>
              <p className="text-xs text-amber-900/80 mt-0.5">
                Settle via OPay, card, or bank transfer to unlock your private Google Meet link.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => handlePayment(pendingPaymentBooking.id)}
              disabled={payingBookingId === pendingPaymentBooking.id}
              className="inline-flex items-center gap-2 rounded-full bg-[#060f26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>
                {payingBookingId === pendingPaymentBooking.id
                  ? "Redirecting..."
                  : "Complete Payment"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setModalBookingToCancel(pendingPaymentBooking)}
              className="rounded-full border border-amber-300 bg-white px-4 py-2.5 text-xs font-semibold text-amber-950 hover:bg-amber-100/70 transition-colors cursor-pointer"
            >
              Cancel Hold
            </button>
          </div>
        </div>
      )}

      {/* Hero Row: Welcome + Architectural KPI Ribbon (7 cols) & Live Session Pass (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0040c1]">
                {metrics.activeTrackLabel} · Private 1-on-1 Studio
              </p>
              <h1 className="mt-2 font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-[#060f26] leading-[1.1]">
                Good to see you, {firstName}.
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#52607a] max-w-lg leading-relaxed">
                Your live speaking cadence, fluency vectors, and upcoming private Google Meet rooms—synchronized in one studio view.
              </p>
            </div>
            <Link
              href="/dashboard/book"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0040c1] px-5 py-3 text-xs font-semibold text-white hover:bg-[#060f26] transition-colors shrink-0 whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book a Session</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Flat Single-Elevation 4-Metric Hairline Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#e8effc] pt-5 gap-y-4">
            <div className="pr-4 sm:border-r border-[#e8effc]">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Spoken Hours
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#060f26] tabular-nums">
                {metrics.totalHours.toFixed(1)}h
              </p>
            </div>

            <div className="sm:px-4 sm:border-r border-[#e8effc]">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Upcoming Rooms
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#060f26] tabular-nums">
                {metrics.upcomingCount}
              </p>
            </div>

            <div className="pr-4 sm:px-4 sm:border-r border-[#e8effc]">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Completed
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#060f26] tabular-nums">
                {metrics.completedCount}
              </p>
            </div>

            <div className="sm:pl-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Consistency
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#0040c1] tabular-nums">
                {metrics.consistencyScore}%
              </p>
            </div>
          </div>
        </div>

        {/* Right: Live Next-Session Boarding Pass inside CubicleSpatialSurface */}
        <CubicleSpatialSurface
          tone="midnight"
          enableTilt
          apertureRadius={240}
          className="lg:col-span-5 rounded-[26px] bg-[#060f26] border border-white/10 p-6 sm:p-7 text-white"
        >
          <div className="flex flex-col h-full justify-between gap-5">
            {nextLesson ? (
              <>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7ab2ff]">
                      Next Live Room · {nextLesson.reference}
                    </span>
                    {nextLesson.meetLink && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyCode(
                            nextLesson.meetLink!,
                            nextLesson.reference
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 font-mono text-[10px] text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
                      >
                        {copiedCode ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-[#7ab2ff]" />
                        )}
                        <span>{nextLesson.meetLink.split("/").pop()}</span>
                      </button>
                    )}
                  </div>

                  <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {formatTierLabel(nextLesson.tier)}
                  </h2>

                  <p className="text-xs text-white/75 leading-relaxed">
                    {nextLesson.topic ||
                      "Private 1-on-1 live conversation & pronunciation coaching"}
                  </p>

                  <div className="pt-1 flex items-center gap-2 text-xs font-mono text-[#9ec5ff]">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {nextLesson.formattedSchedule ||
                        nextLesson.scheduledDate ||
                        new Date(nextLesson.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap pt-2 border-t border-white/10">
                  {nextLesson.status === "pending_payment" ? (
                    <button
                      type="button"
                      onClick={() => handlePayment(nextLesson.id)}
                      disabled={payingBookingId === nextLesson.id}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#2970ff] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4f8bff] transition-colors cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay to Unlock Room</span>
                    </button>
                  ) : nextLesson.meetLink ? (
                    <a
                      href={nextLesson.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#2970ff] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4f8bff] transition-colors whitespace-nowrap"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Meeting Room</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        toast.info(
                          "Your Google Meet link activates as soon as the session is confirmed."
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white/75 cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Room Link Pending</span>
                    </button>
                  )}

                  <Link
                    href="/dashboard/chat"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/16 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </Link>
                </div>
              </>
            ) : (
              <div className="flex flex-col h-full justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7ab2ff]">
                    Room Standby
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-bold text-white">
                    No upcoming session locked in yet
                  </h2>
                  <p className="mt-1.5 text-xs text-white/65 leading-relaxed">
                    Reserve your next 1-on-1 slot to generate an instant Google Meet room and coaching brief.
                  </p>
                </div>
                <Link
                  href="/dashboard/book"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2970ff] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4f8bff] transition-colors w-fit"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Your Next Room</span>
                </Link>
              </div>
            )}
          </div>
        </CubicleSpatialSurface>
      </div>

      {/* Bold Interactive Data-Visualization Row (7 + 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <SpeakingVelocityGraph series7d={series7d} series30d={series30d} />
        </div>
        <div className="lg:col-span-5 flex flex-col">
          <FluencySpectrumCard profile={fluencyProfile} />
        </div>
      </div>

      {/* Operational Roster & Quick Launchpad Row (8 + 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: Active Sessions Roster with Segmented Status Filter */}
        <section className="lg:col-span-8 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#ebf1fc]">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#060f26]">
                Active Sessions
              </h2>
              <p className="text-xs text-[#52607a] mt-0.5 tabular-nums">
                {activeBookings.length} active{" "}
                {activeBookings.length === 1 ? "booking" : "bookings"} in your queue
              </p>
            </div>

            {/* Segmented Filter */}
            <div
              role="tablist"
              aria-label="Filter active sessions"
              className="inline-flex items-center rounded-full border border-[#dce6f8] bg-[#f4f8ff] p-1 self-start"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "confirmed", label: "Confirmed" },
                  { id: "pending", label: "Pending" },
                ] as const
              ).map((tab) => {
                const isActive = sessionFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSessionFilter(tab.id)}
                    className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                      isActive ? "text-white" : "text-[#4e5d78] hover:text-[#060f26]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="student-session-filter"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#060f26]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="divide-y divide-[#ebf1fc] mt-2">
              <div className="h-[72px] animate-pulse bg-[#f4f8ff] rounded-xl my-2" />
              <div className="h-[72px] animate-pulse bg-[#f4f8ff] rounded-xl my-2" />
            </div>
          ) : filteredActiveBookings.length > 0 ? (
            <div className="divide-y divide-[#ebf1fc]">
              {filteredActiveBookings.map((b) => {
                const isPendingPay = b.status === "pending_payment";
                const statusColor = isPendingPay
                  ? "text-amber-700"
                  : b.status === "paid" || b.status === "confirmed"
                    ? "text-emerald-700"
                    : "text-[#52607a]";

                return (
                  <div
                    key={b.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#f8fbff] -mx-3 px-3 rounded-2xl transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-heading text-sm font-bold text-[#060f26]">
                          {formatTierLabel(b.tier)}
                        </span>
                        <span className="text-[#c4d3ee]">·</span>
                        <span
                          className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${statusColor}`}
                        >
                          {b.status === "paid"
                            ? "Paid & Ready"
                            : b.status.replace("_", " ")}
                        </span>
                      </div>

                      <p className="text-xs text-[#52607a] mt-1 truncate">
                        {b.topic ? `${b.topic} · ` : ""}
                        <span className="font-mono text-[#060f26]/80">
                          {b.reference}
                        </span>{" "}
                        ·{" "}
                        {b.formattedSchedule ||
                          b.scheduledDate ||
                          new Date(b.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      {isPendingPay && (
                        <button
                          type="button"
                          onClick={() => handlePayment(b.id)}
                          disabled={payingBookingId === b.id}
                          className="rounded-full bg-[#0040c1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#060f26] transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {payingBookingId === b.id ? "Redirecting..." : "Pay Now"}
                        </button>
                      )}

                      {!isPendingPay && b.meetLink && (
                        <a
                          href={b.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#060f26] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Meet</span>
                        </a>
                      )}

                      <Link
                        href="/dashboard/chat"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6f8] bg-white px-3.5 py-2 text-xs font-semibold text-[#060f26] hover:bg-[#f4f8ff] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#0040c1]" />
                        <span>Chat</span>
                      </Link>

                      <a
                        href={`https://wa.me/${tutorWhatsApp}?text=${encodeURIComponent(`Hi, I have a question about my booking ${b.reference}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-full border border-[#dce6f8] text-emerald-700 hover:bg-emerald-50 transition-colors"
                        title="WhatsApp Tutor"
                        aria-label={`WhatsApp tutor about ${b.reference}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setModalBookingToCancel(b)}
                        disabled={cancellingBookingId === b.id}
                        className="px-3 py-2 text-xs font-semibold text-[#64748b] hover:text-rose-600 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#52607a]">
                No sessions match this filter.
              </p>
              <Link
                href="/dashboard/book"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#060f26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book a Session</span>
              </Link>
            </div>
          )}
        </section>

        {/* Right 4 Cols: Studio Launchpad & Recent History */}
        <div className="lg:col-span-4 space-y-6">
          {/* Studio Quick Launchpad */}
          <section className="rounded-[26px] border border-[#dce6f8] bg-white p-6">
            <h3 className="font-heading text-base font-bold text-[#060f26]">
              Studio Launchpad
            </h3>
            <div className="mt-4 divide-y divide-[#ebf1fc]">
              <Link
                href="/dashboard/book"
                className="py-3 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#edf3ff] text-[#0040c1] flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#060f26] group-hover:text-[#0040c1] transition-colors">
                      Reserve a New Slot
                    </p>
                    <p className="text-[11px] text-[#64748b]">
                      Instant Google Meet link
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#94a3b8] group-hover:text-[#0040c1] transition-colors" />
              </Link>

              <button
                type="button"
                onClick={() => setIsTestModalOpen(true)}
                className="w-full py-3 flex items-center justify-between gap-3 group text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#f1f5f9] text-[#060f26] flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#060f26] group-hover:text-[#0040c1] transition-colors">
                      Audio & Camera Check
                    </p>
                    <p className="text-[11px] text-[#64748b]">
                      Test camera &amp; microphone
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#94a3b8] group-hover:text-[#0040c1] transition-colors" />
              </button>

              <Link
                href="/dashboard/chat"
                className="py-3 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#f1f5f9] text-[#060f26] flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#060f26] group-hover:text-[#0040c1] transition-colors">
                      Direct Coach Messaging
                    </p>
                    <p className="text-[11px] text-[#64748b]">
                      Prep notes & homework
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#94a3b8] group-hover:text-[#0040c1] transition-colors" />
              </Link>
            </div>
          </section>

          {/* Recent Lesson History */}
          <section className="rounded-[26px] border border-[#dce6f8] bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-[#060f26]">
                Recent History
              </h3>
              <Link
                href="/dashboard/history"
                className="font-mono text-[11px] font-semibold text-[#0040c1] hover:underline"
              >
                View All
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-2.5">
                <div className="h-11 bg-[#f4f8ff] animate-pulse rounded-xl" />
                <div className="h-11 bg-[#f4f8ff] animate-pulse rounded-xl" />
              </div>
            ) : pastLessons.length > 0 ? (
              <div className="mt-3 divide-y divide-[#ebf1fc]">
                {pastLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#060f26] truncate">
                        {formatTierLabel(lesson.tier)}
                      </p>
                      <p className="font-mono text-[11px] text-[#64748b] mt-0.5 tabular-nums">
                        {new Date(lesson.createdAt).toLocaleDateString()} ·{" "}
                        {lesson.status}
                      </p>
                    </div>

                    {lesson.status === "completed" && !lesson.hasFeedback && (
                      <button
                        type="button"
                        onClick={() => setFeedbackBooking(lesson)}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 transition-colors shrink-0 cursor-pointer"
                      >
                        <Star className="w-3 h-3" />
                        <span>Review</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748b] text-center py-6">
                Completed lessons will appear here.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Equipment Pre-Flight Modal */}
      <EquipmentTestModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
      />

      {/* Post-Lesson Feedback Modal */}
      {feedbackBooking && (
        <FeedbackModal
          isOpen={Boolean(feedbackBooking)}
          bookingId={feedbackBooking.id}
          studentId={userData.uid}
          studentName={userData.displayName || userData.fullName || "Student"}
          tier={feedbackBooking.tier}
          scheduledDate={
            feedbackBooking.formattedSchedule || feedbackBooking.scheduledDate
          }
          onClose={() => setFeedbackBooking(null)}
          onSubmitted={() => {
            setBookings((prev) =>
              prev.map((b) =>
                b.id === feedbackBooking.id ? { ...b, hasFeedback: true } : b
              )
            );
          }}
        />
      )}

      {/* Booking Cancellation Modal */}
      <ConfirmationModal
        isOpen={Boolean(modalBookingToCancel)}
        title="Cancel Lesson Booking?"
        description={`Are you sure you want to cancel this ${modalBookingToCancel?.tier || ""} session (Ref: ${modalBookingToCancel?.reference || ""})? Under our 24-hour policy, this time slot will be reopened.`}
        confirmText="Confirm Cancellation"
        cancelText="Keep Booking"
        variant="danger"
        iconName="alert"
        loading={Boolean(cancellingBookingId)}
        onConfirm={confirmCancel}
        onCancel={() => setModalBookingToCancel(null)}
      />
    </div>
  );
}
