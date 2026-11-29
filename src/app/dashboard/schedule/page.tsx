"use client";

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSearchParams } from "next/navigation";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  Clock,
  Video,
  Plus,
  RefreshCw,
  X,
  CheckCircle2,
  Ban,
  CreditCard,
  Copy,
  SlidersHorizontal,
  ArrowUpRight,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { sendAppNotification } from "@/lib/notifications";
import { formatDualTime } from "@/lib/timezone";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  createDemoStudentBookings,
  createDemoTutorBookings,
  formatTierLabel,
  getBookingPriceNgn,
  formatNairaFull,
} from "@/lib/dashboard-analytics";

interface Booking {
  id: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  reference: string;
  tier: string;
  status: string;
  scheduledDate?: string;
  scheduledTime?: string;
  formattedSchedule?: string;
  meetLink?: string;
  meetingCode?: string;
  topic?: string;
  createdAt: string;
}

type StatusFilter = "all" | "upcoming" | "pending_payment" | "completed" | "cancelled";

function SchedulePageInner() {
  const { user, userData } = useAuth();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && (previewParam === "student" || previewParam === "tutor");
  const isTutor = userData ? userData.role === "tutor" : previewParam === "tutor";
  const previewQuery = isPreview ? `?preview=${previewParam}` : "";

  const [bookings, setBookings] = useState<Booking[]>(() => {
    if (!isPreview) return [];
    return (isTutor ? createDemoTutorBookings() : createDemoStudentBookings()).map((b) => ({
      ...b,
      scheduledDate:
        b.scheduledDate && /^\d{4}-\d{2}-\d{2}$/.test(b.scheduledDate)
          ? b.scheduledDate
          : undefined,
    }));
  });
  const [loading, setLoading] = useState(!isPreview);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Student Reschedule Modal
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("10:00");
  const [savingReschedule, setSavingReschedule] = useState(false);

  // Tutor Manual Booking / Block Modal
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualType, setManualType] = useState<"booking" | "block">("booking");
  const [manualDate, setManualDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [manualTime, setManualTime] = useState("14:00");
  const [manualEmail, setManualEmail] = useState("");
  const [manualTier, setManualTier] = useState("standard");
  const [manualReason, setManualReason] = useState("");
  const [savingManual, setSavingManual] = useState(false);

  // Confirmation Modal State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    variant: "danger" | "primary" | "warning";
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmText: "Confirm",
    variant: "primary",
    onConfirm: () => {},
  });

  useEffect(() => {
    if (isPreview || !userData?.uid || !db) return;

    const q = isTutor
      ? query(collection(db, "bookings"), orderBy("createdAt", "desc"))
      : query(collection(db, "bookings"), where("studentId", "==", userData.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Booking[];
        list.sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        setBookings(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching schedule:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userData?.uid, isTutor, isPreview]);

  const counts = useMemo(() => {
    const upcoming = bookings.filter(
      (b) => b.status === "confirmed" || b.status === "paid"
    ).length;
    const pending = bookings.filter((b) => b.status === "pending_payment").length;
    const completed = bookings.filter((b) => b.status === "completed").length;
    const cancelled = bookings.filter((b) => b.status === "cancelled").length;
    return { all: bookings.length, upcoming, pending, completed, cancelled };
  }, [bookings]);

  // Visual 7-day cadence density bars computed from bookings
  const dayDensity = useMemo(() => {
    const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const bucketCounts = [0, 0, 0, 0, 0, 0, 0];

    for (const b of bookings) {
      if (b.status === "cancelled") continue;
      const d = new Date(b.scheduledDate || b.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const idx = (d.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
      bucketCounts[idx] += 1;
    }

    const max = Math.max(1, ...bucketCounts);
    return labels.map((label, i) => ({
      label,
      count: bucketCounts[i],
      pct: Math.round((bucketCounts[i] / max) * 100),
    }));
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "upcoming") {
        return b.status === "confirmed" || b.status === "paid";
      }
      return b.status === statusFilter;
    });
  }, [bookings, statusFilter]);

  const handlePayNow = async (booking: Booking) => {
    if (isPreview) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id
            ? {
                ...b,
                status: "paid",
                meetLink: b.meetLink || "https://meet.google.com/cub-paid-live",
              }
            : b
        )
      );
      toast.success(`Payment verified for ${booking.reference}`);
      return;
    }

    setProcessingId(booking.id);
    try {
      let res = await fetch("/api/bachs/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id }),
      });

      if (!res.ok) {
        res = await fetch("/api/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId: booking.id }),
        });
      }

      const data = await res.json();
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        toast.error(data.error || "Unable to launch payment checkout.");
      }
    } catch {
      toast.error("Failed to initialize payment gateway.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleStudentCancel = (booking: Booking) => {
    setConfirmDialog({
      isOpen: true,
      title: "Cancel this session?",
      description: `Reference ${booking.reference} will be cancelled and removed from your active schedule.`,
      confirmText: "Cancel Session",
      variant: "danger",
      onConfirm: async () => {
        setConfirmDialog((p) => ({ ...p, isOpen: false }));
        if (isPreview) {
          setBookings((prev) =>
            prev.map((b) =>
              b.id === booking.id ? { ...b, status: "cancelled" } : b
            )
          );
          toast.success("Session cancelled");
          return;
        }
        setProcessingId(booking.id);
        try {
          const res = await fetch(`/api/student/bookings/${booking.id}/cancel`, {
            method: "DELETE",
          });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Failed to cancel session");
          }
          toast.success("Session cancelled successfully.");
        } catch (err: unknown) {
          toast.error(err instanceof Error ? err.message : "Cancel failed");
        } finally {
          setProcessingId(null);
        }
      },
    });
  };

  const handleTutorStatusChange = async (
    booking: Booking,
    newStatus: "completed" | "confirmed" | "cancelled"
  ) => {
    if (isPreview) {
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: newStatus } : b))
      );
      toast.success(`Updated ${booking.reference} to ${newStatus}`);
      return;
    }

    setProcessingId(booking.id);
    try {
      const res = await fetch(`/api/tutor/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      toast.success(`Session marked ${newStatus}`);
    } catch {
      toast.error("Could not update session status.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleSaveReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleBooking || !newDate || !newTime) return;

    const formatted = `${new Date(`${newDate}T${newTime}:00`).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })} · ${newTime} WAT`;

    if (isPreview) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === rescheduleBooking.id
            ? {
                ...b,
                scheduledDate: newDate,
                scheduledTime: newTime,
                formattedSchedule: formatted,
              }
            : b
        )
      );
      setRescheduleBooking(null);
      toast.success(`Rescheduled to ${formatted}`);
      return;
    }

    setSavingReschedule(true);
    try {
      await updateDoc(doc(db, "bookings", rescheduleBooking.id), {
        scheduledDate: newDate,
        scheduledTime: newTime,
        formattedSchedule: formatted,
        rescheduledAt: new Date().toISOString(),
      });
      await sendAppNotification({
        userId: "tutor_cubicle",
        title: "Session Rescheduled",
        message: `${userData?.displayName || "A student"} moved ${rescheduleBooking.reference} to ${formatted}.`,
        type: "booking",
        link: "/dashboard/schedule",
      });
      toast.success("Session rescheduled!");
      setRescheduleBooking(null);
    } catch {
      toast.error("Unable to reschedule session.");
    } finally {
      setSavingReschedule(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualDate || !manualTime) return;

    if (isPreview) {
      const created: Booking = {
        id: `manual-${Date.now()}`,
        studentId: manualType === "block" ? "blocked" : "manual-student",
        studentName:
          manualType === "block"
            ? manualReason || "Personal Hold"
            : manualEmail || "Walk-in Student",
        reference: `CUB-M${Math.floor(100 + Math.random() * 899)}`,
        tier: manualType === "block" ? "block" : manualTier,
        status: "confirmed",
        scheduledDate: manualDate,
        scheduledTime: manualTime,
        formattedSchedule: `${manualDate} · ${manualTime} WAT`,
        meetLink:
          manualType === "block" ? undefined : "https://meet.google.com/cub-man-live",
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [created, ...prev]);
      setShowManualModal(false);
      setManualEmail("");
      setManualReason("");
      toast.success(
        manualType === "block" ? "Time slot blocked" : "Manual session scheduled"
      );
      return;
    }

    setSavingManual(true);
    try {
      const res = await fetch("/api/tutor/bookings/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: manualType,
          date: manualDate,
          time: manualTime,
          studentEmail: manualEmail,
          tier: manualTier,
          reason: manualReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save entry");
      toast.success(
        manualType === "block"
          ? "Slot blocked on calendar!"
          : "Manual session created!"
      );
      setShowManualModal(false);
      setManualEmail("");
      setManualReason("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save manual slot");
    } finally {
      setSavingManual(false);
    }
  };

  const statusMeta = (status: string) => {
    switch (status) {
      case "confirmed":
      case "paid":
        return { label: "Confirmed", dot: "bg-[#0040c1]", text: "text-[#0040c1]" };
      case "pending_payment":
        return { label: "Payment Due", dot: "bg-amber-500", text: "text-amber-700" };
      case "completed":
        return { label: "Completed", dot: "bg-emerald-600", text: "text-emerald-700" };
      case "cancelled":
        return { label: "Cancelled", dot: "bg-rose-500", text: "text-rose-600" };
      default:
        return { label: status.replace("_", " "), dot: "bg-slate-400", text: "text-slate-600" };
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Architectural Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
            {isTutor ? "Teaching Schedule" : "Your Schedule"}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
            Session Schedule
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {isTutor ? (
            <button
              type="button"
              onClick={() => setShowManualModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Manual Session / Block</span>
            </button>
          ) : (
            <Link
              href={`/dashboard/book${previewQuery}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Book New Session</span>
            </Link>
          )}
        </div>
      </div>

      {/* Top Strip: KPI Counters + Weekly Cadence Bar Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {[
            { label: "Upcoming Live", value: counts.upcoming, accent: "text-[#0040c1]" },
            { label: "Payment Due", value: counts.pending, accent: "text-amber-600" },
            { label: "Completed", value: counts.completed, accent: "text-emerald-700" },
            { label: "Total Bookings", value: counts.all, accent: "text-[#060f26]" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-[#dce6f8] rounded-2xl p-5 flex flex-col justify-between"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6d7f9c]">
                {stat.label}
              </span>
              <span
                className={`font-heading text-3xl font-bold tabular-nums mt-3 ${stat.accent}`}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        <CubicleSpatialSurface
          tone="midnight"
          className="lg:col-span-7 rounded-2xl bg-[#060f26] border border-[#193064] p-5 sm:p-6 text-white"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                Weekly Session Load
              </p>
              <h2 className="font-heading text-base font-bold text-white mt-0.5">
                Day-by-Day Distribution
              </h2>
            </div>
            <span className="font-mono text-xs text-[#9cb6e2] tabular-nums">
              {counts.upcoming + counts.completed} active bookings
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-28 pt-2">
            {dayDensity.map((bar) => (
              <div key={bar.label} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono text-[10px] text-[#7ab2ff] tabular-nums">
                  {bar.count > 0 ? bar.count : "·"}
                </span>
                <div className="w-full h-16 rounded-lg bg-white/8 flex items-end overflow-hidden p-0.5">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(bar.count > 0 ? 18 : 6, bar.pct)}%` }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    className={`w-full rounded-md ${
                      bar.count > 0 ? "bg-[#2970ff]" : "bg-white/15"
                    }`}
                  />
                </div>
                <span className="font-mono text-[10px] uppercase text-[#9cb6e2]">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </CubicleSpatialSurface>
      </div>

      {/* Segmented Status Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-[#dce6f8]"
          role="tablist"
          aria-label="Filter sessions by status"
        >
          {(
            [
              { id: "all", label: `All (${counts.all})` },
              { id: "upcoming", label: `Upcoming (${counts.upcoming})` },
              { id: "pending_payment", label: `Unpaid (${counts.pending})` },
              { id: "completed", label: `Completed (${counts.completed})` },
              { id: "cancelled", label: `Cancelled (${counts.cancelled})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active ? "text-white" : "text-[#556987] hover:text-[#060f26]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="schedule-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#060f26]"
                  />
                )}
                <span className="relative z-10 tabular-nums">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#6d7f9c] font-mono">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#0040c1]" />
          <span>Showing {filteredBookings.length} sessions</span>
        </div>
      </div>

      {/* Bookings Stream */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 rounded-2xl bg-white border border-[#e3ecfb] animate-pulse"
            />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white border border-[#dce6f8] rounded-[24px] p-12 text-center">
          <Calendar className="w-8 h-8 text-[#0040c1] mx-auto mb-3" />
          <h3 className="font-heading text-lg font-bold text-[#060f26]">
            No sessions match this filter
          </h3>
          <p className="text-xs text-[#6d7f9c] mt-1 max-w-sm mx-auto">
            {isTutor
              ? "Switch filters or create a manual session block on your calendar."
              : "Book your next 1-on-1 studio session to keep your fluency momentum moving."}
          </p>
          {!isTutor && (
            <Link
              href={`/dashboard/book${previewQuery}`}
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-[#0040c1] text-white text-xs font-semibold hover:bg-[#00349e] transition-colors"
            >
              <span>Schedule a Lesson</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => {
            const st = statusMeta(booking.status);
            const isActive =
              booking.status === "confirmed" || booking.status === "paid";
            const dual =
              booking.scheduledDate && booking.scheduledTime
                ? formatDualTime(
                    booking.scheduledDate,
                    booking.scheduledTime,
                    userData?.timeZone
                  )
                : null;

            return (
              <div
                key={booking.id}
                className="bg-white border border-[#dce6f8] hover:border-[#b7cdf5] rounded-2xl p-5 sm:p-6 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                        <span className={st.text}>{st.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#7c8fa8]">
                        {booking.reference}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#060f26] tabular-nums">
                        {formatTierLabel(booking.tier)} ·{" "}
                        {formatNairaFull(getBookingPriceNgn(booking.tier))}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg font-bold text-[#060f26] truncate">
                      {isTutor
                        ? booking.studentName || booking.studentEmail || "Private Student"
                        : booking.topic || formatTierLabel(booking.tier)}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#556987]">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Clock className="w-3.5 h-3.5 text-[#0040c1]" />
                        <span>
                          {booking.formattedSchedule ||
                            `${booking.scheduledDate || "Flexible"} ${booking.scheduledTime || ""}`}
                        </span>
                      </span>
                      {dual?.isDifferent && (
                        <span className="font-mono text-[11px] text-[#0040c1]">
                          Local: {dual.localFormatted}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Cluster */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isActive && booking.meetLink && (
                      <>
                        <a
                          href={booking.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Room</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(booking.meetLink || "");
                            toast.success("Meeting link copied!");
                          }}
                          aria-label={`Copy room link for ${booking.reference}`}
                          className="p-2.5 rounded-xl border border-[#dce6f8] text-[#556987] hover:text-[#0040c1] hover:border-[#0040c1] transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    {!isTutor && booking.status === "pending_payment" && (
                      <button
                        type="button"
                        disabled={processingId === booking.id}
                        onClick={() => handlePayNow(booking)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#060f26] hover:bg-[#132248] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>
                          {processingId === booking.id ? "Processing..." : "Complete Payment"}
                        </span>
                      </button>
                    )}

                    {!isTutor && (isActive || booking.status === "pending_payment") && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleBooking(booking);
                            setNewDate(
                              booking.scheduledDate ||
                                new Date(Date.now() + 86_400_000 * 2)
                                  .toISOString()
                                  .split("T")[0]
                            );
                            setNewTime(booking.scheduledTime || "15:00");
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#dce6f8] hover:border-[#0040c1] text-[#060f26] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[#0040c1]" />
                          <span>Reschedule</span>
                        </button>
                        <button
                          type="button"
                          disabled={processingId === booking.id}
                          onClick={() => handleStudentCancel(booking)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}

                    {isTutor && booking.status !== "completed" && booking.status !== "cancelled" && (
                      <>
                        <button
                          type="button"
                          disabled={processingId === booking.id}
                          onClick={() => handleTutorStatusChange(booking, "completed")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Completed</span>
                        </button>
                        <button
                          type="button"
                          disabled={processingId === booking.id}
                          onClick={() => handleTutorStatusChange(booking, "cancelled")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Reschedule Modal */}
      <AnimatePresence>
        {rescheduleBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060f26]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                    24h Reschedule Policy
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    Move Session {rescheduleBooking.reference}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRescheduleBooking(null)}
                  aria-label="Close reschedule modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveReschedule} className="space-y-4">
                <div>
                  <label
                    htmlFor="reschedule-date"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    New Date
                  </label>
                  <input
                    id="reschedule-date"
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-sm font-mono text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reschedule-time"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    New Time (WAT)
                  </label>
                  <input
                    id="reschedule-time"
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-sm font-mono text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRescheduleBooking(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] hover:bg-[#f6f9ff] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingReschedule}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {savingReschedule ? "Saving..." : "Confirm New Slot"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Tutor Manual Booking / Block Modal */}
      <AnimatePresence>
        {showManualModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060f26]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                    Manual Booking
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    Add Manual Entry
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  aria-label="Close manual entry modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#f1f6ff] border border-[#dce6f8]">
                <button
                  type="button"
                  onClick={() => setManualType("booking")}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    manualType === "booking"
                      ? "bg-[#060f26] text-white"
                      : "text-[#556987]"
                  }`}
                >
                  Student Session
                </button>
                <button
                  type="button"
                  onClick={() => setManualType("block")}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    manualType === "block"
                      ? "bg-[#060f26] text-white"
                      : "text-[#556987]"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Block Slot</span>
                </button>
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="manual-date"
                      className="block text-xs font-semibold text-[#060f26] mb-1.5"
                    >
                      Date
                    </label>
                    <input
                      id="manual-date"
                      type="date"
                      required
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs font-mono text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="manual-time"
                      className="block text-xs font-semibold text-[#060f26] mb-1.5"
                    >
                      Time (WAT)
                    </label>
                    <input
                      id="manual-time"
                      type="time"
                      required
                      value={manualTime}
                      onChange={(e) => setManualTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs font-mono text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                    />
                  </div>
                </div>

                {manualType === "booking" ? (
                  <>
                    <div>
                      <label
                        htmlFor="manual-email"
                        className="block text-xs font-semibold text-[#060f26] mb-1.5"
                      >
                        Student Email
                      </label>
                      <input
                        id="manual-email"
                        type="email"
                        required
                        placeholder="student@domain.com"
                        value={manualEmail}
                        onChange={(e) => setManualEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="manual-tier"
                        className="block text-xs font-semibold text-[#060f26] mb-1.5"
                      >
                        Session Tier
                      </label>
                      <select
                        id="manual-tier"
                        value={manualTier}
                        onChange={(e) => setManualTier(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                      >
                        <option value="trial">Discovery Trial (30m)</option>
                        <option value="standard">Standard 60m (₦15,000)</option>
                        <option value="intensive">Intensive 90m (₦25,000)</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <div>
                    <label
                      htmlFor="manual-reason"
                      className="block text-xs font-semibold text-[#060f26] mb-1.5"
                    >
                      Block Note (Optional)
                    </label>
                    <input
                      id="manual-reason"
                      type="text"
                      placeholder="e.g. Exam grading or travel buffer"
                      value={manualReason}
                      onChange={(e) => setManualReason(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowManualModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingManual}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {savingManual
                      ? "Saving..."
                      : manualType === "block"
                        ? "Block Time Slot"
                        : "Create Session"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        description={confirmDialog.description}
        confirmText={confirmDialog.confirmText}
        variant={confirmDialog.variant}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((p) => ({ ...p, isOpen: false }))}
      />
    </div>
  );
}

export default function SchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SchedulePageInner />
    </Suspense>
  );
}
