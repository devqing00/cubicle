"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MessageSquare,
  Video,
  X,
} from "lucide-react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { toast } from "sonner";
import type { UserData } from "@/lib/AuthContext";
import { db } from "@/lib/firebase";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { TutorRevenueConsole } from "./viz/TutorRevenueConsole";
import { TierMixInstrument } from "./viz/TierMixInstrument";
import {
  buildTutorRevenueSeries,
  computeTutorMetrics,
  createDemoTutorBookings,
  formatNairaFull,
  formatTierLabel,
  getBookingPriceNgn,
  type DashboardBooking,
} from "@/lib/dashboard-analytics";

interface TutorDashboardProps {
  userData: UserData;
  previewMode?: boolean;
}

type RosterTab = "upcoming" | "history";

export default function TutorDashboard({
  userData,
  previewMode = false,
}: TutorDashboardProps) {
  const [bookings, setBookings] = useState<DashboardBooking[]>(() =>
    previewMode ? createDemoTutorBookings() : []
  );
  const [loading, setLoading] = useState(!previewMode);
  const [actionLoading, setActionLoading] = useState(false);
  const [rosterTab, setRosterTab] = useState<RosterTab>("upcoming");
  const [copiedCode, setCopiedCode] = useState(false);

  const [rejectModalBooking, setRejectModalBooking] =
    useState<DashboardBooking | null>(null);
  const [completeModalBooking, setCompleteModalBooking] =
    useState<DashboardBooking | null>(null);

  useEffect(() => {
    if (previewMode || !db) return;

    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedBookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as DashboardBooking[];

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

  const metrics = useMemo(() => computeTutorMetrics(bookings), [bookings]);

  const revenue7d = useMemo(
    () => buildTutorRevenueSeries(bookings, "7d"),
    [bookings]
  );

  const revenue30d = useMemo(
    () => buildTutorRevenueSeries(bookings, "30d"),
    [bookings]
  );

  const upcomingLessons = useMemo(
    () =>
      bookings
        .filter((l) => l.status === "confirmed" || l.status === "paid")
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [bookings]
  );

  const nextLesson = upcomingLessons[0] || null;

  const pastLessons = useMemo(
    () =>
      bookings
        .filter((l) => l.status === "completed" || l.status === "cancelled")
        .slice(0, 6),
    [bookings]
  );

  const pendingApprovals = useMemo(
    () => bookings.filter((l) => l.status === "pending_payment"),
    [bookings]
  );

  const handleApprove = async (id: string) => {
    if (previewMode) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                status: "confirmed",
                meetLink: "https://meet.google.com/cub-appr-live",
              }
            : b
        )
      );
      toast.success("Booking approved and moved to upcoming roster.");
      return;
    }

    setActionLoading(true);
    try {
      await fetch(`/api/tutor/bookings/manual/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "confirmed" }),
      });
      toast.success("Booking approved and confirmed.");
    } catch (e) {
      console.error(e);
      toast.error("Failed to approve booking.");
    } finally {
      setActionLoading(false);
    }
  };

  const confirmReject = async () => {
    if (!rejectModalBooking) return;

    if (previewMode) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === rejectModalBooking.id ? { ...b, status: "cancelled" } : b
        )
      );
      toast.success("Booking rejected.");
      setRejectModalBooking(null);
      return;
    }

    setActionLoading(true);
    try {
      await fetch(`/api/tutor/bookings/manual/${rejectModalBooking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      toast.success("Booking rejected.");
      setRejectModalBooking(null);
    } catch (e) {
      console.error(e);
      toast.error("Failed to reject booking.");
    } finally {
      setActionLoading(false);
    }
  };

  const confirmComplete = async () => {
    if (!completeModalBooking) return;

    if (previewMode) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === completeModalBooking.id ? { ...b, status: "completed" } : b
        )
      );
      toast.success("Lesson marked as completed — earnings updated.");
      setCompleteModalBooking(null);
      return;
    }

    setActionLoading(true);
    try {
      await fetch(`/api/tutor/bookings/manual/${completeModalBooking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
      toast.success("Lesson marked as completed!");
      setCompleteModalBooking(null);
    } catch (e) {
      console.error(e);
      toast.error("Failed to update status.");
    } finally {
      setActionLoading(false);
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

  const firstName =
    userData.firstName ||
    (userData.displayName || userData.fullName || "Instructor").split(" ")[0];

  const activeRosterList =
    rosterTab === "upcoming" ? upcomingLessons : pastLessons;

  return (
    <div className="space-y-6 font-body">
      {/* Executive Command Row (7 + 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Welcome + 4-Metric Hairline Executive KPI Strip */}
        <div className="lg:col-span-7 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0040c1]">
                Tutor Overview
              </p>
              <h1 className="mt-2 font-heading text-3xl sm:text-[34px] font-bold tracking-tight text-[#060f26] leading-[1.1]">
                Welcome back, {firstName}.
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#52607a] max-w-lg leading-relaxed">
                Track earnings, teaching hours, and incoming lesson bookings across your students.
              </p>
            </div>
            <Link
              href="/dashboard/schedule"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#060f26] px-5 py-3 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors shrink-0 whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Manage Schedule</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#e8effc] pt-5 gap-y-4">
            <div className="pr-4 sm:border-r border-[#e8effc]">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Total Earnings
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#060f26] tabular-nums">
                {formatNairaFull(metrics.totalEarnings)}
              </p>
            </div>

            <div className="sm:px-4 sm:border-r border-[#e8effc]">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Hours Taught
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#060f26] tabular-nums">
                {metrics.hoursTaught.toFixed(1)}h
              </p>
            </div>

            <div className="pr-4 sm:px-4 sm:border-r border-[#e8effc]">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Active Students
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#060f26] tabular-nums">
                {metrics.activeStudents}
              </p>
            </div>

            <div className="sm:pl-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#64748b]">
                Completion Rate
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#0040c1] tabular-nums">
                {metrics.completionRate}%
              </p>
            </div>
          </div>
        </div>

        {/* Right: Next Scheduled Class Instructor Deck */}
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
                      Next Class · {nextLesson.reference}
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
                    {nextLesson.studentName ? ` · ${nextLesson.studentName}` : ""}
                  </h2>

                  <p className="text-xs text-white/75 leading-relaxed">
                    {nextLesson.topic || "1-on-1 Live Coaching Room"}
                  </p>

                  <div className="pt-1 flex items-center gap-2 font-mono text-xs text-[#9ec5ff]">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {nextLesson.formattedSchedule ||
                        nextLesson.scheduledDate ||
                        new Date(nextLesson.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-white/10">
                  {nextLesson.meetLink ? (
                    <a
                      href={nextLesson.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#2970ff] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4f8bff] transition-colors whitespace-nowrap"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Start Room</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Create a meet link from your schedule tab.")
                      }
                      className="flex-1 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white/75 cursor-pointer"
                    >
                      Meet Link Pending
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setCompleteModalBooking(nextLesson)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500/25 hover:border-emerald-400/40 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Complete</span>
                  </button>

                  <Link
                    href="/dashboard/chat"
                    className="p-2.5 rounded-full border border-white/15 bg-white/8 text-white hover:bg-white/16 transition-colors"
                    aria-label="Open student chat"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            ) : (
              <div className="flex flex-col h-full justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7ab2ff]">
                    Deck Clear
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-bold text-white">
                    No upcoming classes on deck
                  </h2>
                  <p className="mt-1.5 text-xs text-white/65 leading-relaxed">
                    Approve incoming requests below or open new slots in your availability calendar.
                  </p>
                </div>
                <Link
                  href="/dashboard/availability"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2970ff] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4f8bff] transition-colors w-fit"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Open Availability</span>
                </Link>
              </div>
            )}
          </div>
        </CubicleSpatialSurface>
      </div>

      {/* Bold Executive Analytics Row (8 + 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <TutorRevenueConsole
            series7d={revenue7d}
            series30d={revenue30d}
            avgSessionValue={metrics.avgSessionValue}
            pendingQueueValue={metrics.pendingQueueValue}
          />
        </div>
        <div className="lg:col-span-4 flex flex-col">
          <TierMixInstrument tierMix={metrics.tierMix} />
        </div>
      </div>

      {/* Operations Row: Pending Approvals Queue (7 cols) & Roster Feed (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Action Required: Pending Approvals */}
        <section className="lg:col-span-7 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#ebf1fc]">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#060f26]">
                Pending Approvals
              </h2>
              <p className="text-xs text-[#52607a] mt-0.5">
                Incoming student bookings awaiting manual confirmation
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-[#0040c1] tabular-nums">
              {pendingApprovals.length} Pending ·{" "}
              {formatNairaFull(metrics.pendingQueueValue)}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 mt-4">
              <div className="h-16 bg-[#f4f8ff] animate-pulse rounded-xl" />
              <div className="h-16 bg-[#f4f8ff] animate-pulse rounded-xl" />
            </div>
          ) : pendingApprovals.length > 0 ? (
            <div className="divide-y divide-[#ebf1fc]">
              {pendingApprovals.map((b) => (
                <div
                  key={b.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f8fbff] -mx-3 px-3 rounded-2xl transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-heading text-sm font-bold text-[#060f26]">
                        {b.studentName || "Student Booking"}
                      </span>
                      <span className="text-[#c4d3ee]">·</span>
                      <span className="font-mono text-[11px] font-semibold text-[#0040c1]">
                        {formatTierLabel(b.tier)}
                      </span>
                      <span className="text-[#c4d3ee]">·</span>
                      <span className="font-mono text-[11px] font-bold text-[#060f26] tabular-nums">
                        {formatNairaFull(getBookingPriceNgn(b.tier))}
                      </span>
                    </div>
                    <p className="text-xs text-[#52607a] mt-1">
                      Ref <span className="font-mono">{b.reference}</span> ·{" "}
                      {b.formattedSchedule ||
                        new Date(b.createdAt).toLocaleDateString()}
                      {b.topic ? ` · ${b.topic}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApprove(b.id)}
                      disabled={actionLoading}
                      aria-label={`Approve booking ${b.reference}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#060f26] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0040c1] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectModalBooking(b)}
                      disabled={actionLoading}
                      aria-label={`Reject booking ${b.reference}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#dce6f8] bg-white px-3.5 py-2 text-xs font-semibold text-[#52607a] hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="font-heading text-sm font-bold text-[#060f26]">
                Approval queue is clear
              </p>
              <p className="text-xs text-[#64748b] mt-1">
                Every incoming booking request has been processed.
              </p>
            </div>
          )}
        </section>

        {/* Session Roster & Recent Activity */}
        <section className="lg:col-span-5 rounded-[26px] border border-[#dce6f8] bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#ebf1fc]">
            <h2 className="font-heading text-lg font-bold text-[#060f26]">
              Session Roster
            </h2>
            <div
              role="tablist"
              aria-label="Roster view filter"
              className="inline-flex items-center rounded-full border border-[#dce6f8] bg-[#f4f8ff] p-0.5"
            >
              {(
                [
                  { id: "upcoming", label: "Upcoming" },
                  { id: "history", label: "History" },
                ] as const
              ).map((tab) => {
                const active = rosterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setRosterTab(tab.id)}
                    className={`relative px-3 py-1 text-[11px] font-semibold rounded-full transition-colors cursor-pointer ${
                      active ? "text-white" : "text-[#52607a] hover:text-[#060f26]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="tutor-roster-tab"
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
            <div className="space-y-3 mt-4">
              <div className="h-12 bg-[#f4f8ff] animate-pulse rounded-xl" />
              <div className="h-12 bg-[#f4f8ff] animate-pulse rounded-xl" />
            </div>
          ) : activeRosterList.length > 0 ? (
            <div className="divide-y divide-[#ebf1fc] mt-1">
              {activeRosterList.map((lesson) => (
                <div
                  key={lesson.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#060f26] truncate">
                      {lesson.studentName || formatTierLabel(lesson.tier)}
                    </p>
                    <p className="font-mono text-[11px] text-[#64748b] mt-0.5 truncate tabular-nums">
                      {formatTierLabel(lesson.tier)} ·{" "}
                      {lesson.formattedSchedule ||
                        new Date(lesson.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {rosterTab === "upcoming" ? (
                    <button
                      type="button"
                      onClick={() => setCompleteModalBooking(lesson)}
                      className="shrink-0 rounded-full border border-[#dce6f8] bg-[#f4f8ff] px-3 py-1.5 text-[11px] font-semibold text-[#060f26] hover:bg-[#060f26] hover:text-white transition-colors cursor-pointer"
                    >
                      Mark Done
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52607a] shrink-0">
                      {lesson.status === "completed"
                        ? formatNairaFull(getBookingPriceNgn(lesson.tier))
                        : lesson.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64748b] text-center py-8">
              {rosterTab === "upcoming"
                ? "No confirmed upcoming sessions."
                : "No recent session history yet."}
            </p>
          )}
        </section>
      </div>

      {/* Reject Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(rejectModalBooking)}
        title="Reject Booking Request?"
        description={`Are you sure you want to reject this booking (Ref: ${rejectModalBooking?.reference || ""})? If the student has already paid, an automatic refund credit will be issued.`}
        confirmText="Confirm Rejection"
        cancelText="Keep Booking"
        variant="danger"
        iconName="alert"
        loading={actionLoading}
        onConfirm={confirmReject}
        onCancel={() => setRejectModalBooking(null)}
      />

      {/* Mark Completed Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(completeModalBooking)}
        title="Mark Lesson Completed?"
        description="Marking this session as completed will update your recognized earnings and trigger the post-lesson WhatsApp feedback prompt for the student."
        confirmText="Mark Completed"
        cancelText="Cancel"
        variant="primary"
        iconName="sparkles"
        loading={actionLoading}
        onConfirm={confirmComplete}
        onCancel={() => setCompleteModalBooking(null)}
      />
    </div>
  );
}
