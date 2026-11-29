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
import { motion, AnimatePresence } from "motion/react";
import {
  Film,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  Link2,
  X,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { sendAppNotification } from "@/lib/notifications";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  createDemoStudentBookings,
  createDemoTutorBookings,
  formatTierLabel,
  getBookingDurationHours,
  getBookingPriceNgn,
  formatNairaFull,
} from "@/lib/dashboard-analytics";

interface HistoryBooking {
  id: string;
  studentId: string;
  studentName?: string;
  reference: string;
  tier: string;
  status: string;
  formattedSchedule?: string;
  createdAt: string;
  recordingUrl?: string;
  topic?: string;
}

function HistoryPageInner() {
  const { user, userData } = useAuth();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && (previewParam === "student" || previewParam === "tutor");
  const isTutor = userData ? userData.role === "tutor" : previewParam === "tutor";

  const [bookings, setBookings] = useState<HistoryBooking[]>(() => {
    if (!isPreview) return [];
    const base = isTutor ? createDemoTutorBookings() : createDemoStudentBookings();
    return base.map((b, idx) => ({
      ...b,
      recordingUrl:
        b.status === "completed" && idx % 2 === 0
          ? "https://drive.google.com/file/d/cubicle-session-replay"
          : undefined,
    }));
  });
  const [loading, setLoading] = useState(!isPreview);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "recorded" | "cancelled">("all");

  // Tutor Attach Recording Modal
  const [recordingModalBooking, setRecordingModalBooking] =
    useState<HistoryBooking | null>(null);
  const [recordingUrlInput, setRecordingUrlInput] = useState("");
  const [savingRecording, setSavingRecording] = useState(false);

  // Payment auto-verify on redirect return (?payment=success&reference=...)
  useEffect(() => {
    if (isPreview) return;
    const paymentStatus = searchParams.get("payment");
    const reference = searchParams.get("reference") || searchParams.get("trxref");
    if (!reference && paymentStatus !== "success") return;

    const verifyPayment = async () => {
      try {
        let res = await fetch("/api/bachs/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        });
        if (!res.ok) {
          res = await fetch("/api/paystack/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference }),
          });
        }
        const data = await res.json();
        if (res.ok && data.success) {
          toast.success("Payment verified! Your studio session is confirmed.");
        }
      } catch (err) {
        console.error("Payment verification error:", err);
      } finally {
        if (typeof window !== "undefined") {
          window.history.replaceState({}, "", window.location.pathname);
        }
      }
    };

    verifyPayment();
  }, [searchParams, isPreview]);

  useEffect(() => {
    if (isPreview || !userData?.uid || !db) return;

    const q = isTutor
      ? query(collection(db, "bookings"), orderBy("createdAt", "desc"))
      : query(collection(db, "bookings"), where("studentId", "==", userData.uid));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as HistoryBooking[];
        list.sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        setBookings(list);
        setLoading(false);
      },
      (err) => {
        console.error("Failed loading history:", err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [userData?.uid, isTutor, isPreview]);

  const metrics = useMemo(() => {
    const completed = bookings.filter((b) => b.status === "completed");
    const recorded = bookings.filter((b) => Boolean(b.recordingUrl));
    const totalHours = Number(
      completed
        .reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0)
        .toFixed(1)
    );
    const totalValue = completed.reduce(
      (sum, b) => sum + getBookingPriceNgn(b.tier),
      0
    );
    return {
      completedCount: completed.length,
      recordedCount: recorded.length,
      totalHours,
      totalValue,
    };
  }, [bookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter === "completed" && b.status !== "completed") return false;
      if (statusFilter === "recorded" && !b.recordingUrl) return false;
      if (statusFilter === "cancelled" && b.status !== "cancelled") return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        b.reference.toLowerCase().includes(q) ||
        (b.studentName || "").toLowerCase().includes(q) ||
        (b.topic || "").toLowerCase().includes(q) ||
        b.tier.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, searchQuery]);

  const handleSaveRecording = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordingModalBooking || !recordingUrlInput.trim()) return;

    const cleanUrl = recordingUrlInput.trim();

    if (isPreview) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === recordingModalBooking.id
            ? { ...b, recordingUrl: cleanUrl, status: "completed" }
            : b
        )
      );
      setRecordingModalBooking(null);
      setRecordingUrlInput("");
      toast.success("Recording attached to session ledger");
      return;
    }

    setSavingRecording(true);
    try {
      await updateDoc(doc(db, "bookings", recordingModalBooking.id), {
        recordingUrl: cleanUrl,
        status: "completed",
        completedAt: new Date().toISOString(),
      });
      if (recordingModalBooking.studentId) {
        await sendAppNotification({
          userId: recordingModalBooking.studentId,
          title: "Session Recording Ready",
          message: `Your replay for ${recordingModalBooking.reference} is now available in Session History.`,
          type: "system",
          link: "/dashboard/history",
        });
      }
      toast.success("Recording URL attached and student notified!");
      setRecordingModalBooking(null);
      setRecordingUrlInput("");
    } catch {
      toast.error("Could not save recording URL.");
    } finally {
      setSavingRecording(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
          Past Lessons
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
          Lesson History &amp; Recordings
        </h1>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <CubicleSpatialSurface
          tone="midnight"
          className="lg:col-span-5 rounded-2xl bg-[#060f26] border border-[#193064] p-6 text-white"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
            Total Speaking Time
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-heading text-4xl font-bold tabular-nums text-white">
              {metrics.totalHours}h
            </span>
            <span className="text-xs text-[#9cb6e2]">
              across {metrics.completedCount} completed sessions
            </span>
          </div>
          <p className="font-mono text-xs text-[#7ab2ff] mt-4 tabular-nums">
            Total Completed Value: {formatNairaFull(metrics.totalValue)}
          </p>
        </CubicleSpatialSurface>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "Completed",
              value: metrics.completedCount,
              sub: "Verified classes",
              icon: CheckCircle2,
            },
            {
              label: "Replays Saved",
              value: metrics.recordedCount,
              sub: "Google Drive links",
              icon: Film,
            },
            {
              label: "Total Entries",
              value: bookings.length,
              sub: "All statuses",
              icon: History,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white border border-[#dce6f8] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6d7f9c]">
                    {stat.label}
                  </span>
                  <Icon className="w-4 h-4 text-[#0040c1]" />
                </div>
                <div className="mt-4">
                  <p className="font-heading text-3xl font-bold text-[#060f26] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-[#6d7f9c] mt-0.5">{stat.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#dce6f8] rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by reference, topic, or student..."
            aria-label="Search session history"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#f6f9ff] border border-[#dce6f8] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f6f9ff] border border-[#dce6f8]">
          {(
            [
              { id: "all", label: "All" },
              { id: "completed", label: "Completed" },
              { id: "recorded", label: "With Replay" },
              { id: "cancelled", label: "Cancelled" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === f.id
                  ? "bg-[#060f26] text-white"
                  : "text-[#556987] hover:text-[#060f26]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* High-Density Tabular Ledger */}
      <div className="bg-white border border-[#dce6f8] rounded-[24px] overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-[#f6f9ff] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Film className="w-8 h-8 text-[#0040c1] mx-auto mb-3" />
            <p className="font-heading text-base font-bold text-[#060f26]">
              No matching records found
            </p>
            <p className="text-xs text-[#6d7f9c] mt-1">
              Completed sessions and cloud replays will automatically appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e5edf9] bg-[#f8fbff] font-mono text-[10px] uppercase tracking-[0.16em] text-[#6d7f9c]">
                  <th className="py-3.5 px-5">Ref</th>
                  <th className="py-3.5 px-4">{isTutor ? "Student" : "Session Focus"}</th>
                  <th className="py-3.5 px-4">Tier</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Replay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3fb] text-xs">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#f9fbff] transition-colors">
                    <td className="py-4 px-5 font-mono font-semibold text-[#060f26] whitespace-nowrap">
                      {row.reference}
                    </td>
                    <td className="py-4 px-4 font-medium text-[#060f26]">
                      {isTutor
                        ? row.studentName || "Student"
                        : row.topic || formatTierLabel(row.tier)}
                    </td>
                    <td className="py-4 px-4 font-mono text-[#556987] whitespace-nowrap tabular-nums">
                      {formatTierLabel(row.tier)}
                    </td>
                    <td className="py-4 px-4 font-mono text-[#556987] whitespace-nowrap">
                      {row.formattedSchedule ||
                        new Date(row.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-semibold capitalize">
                        {row.status === "completed" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : row.status === "cancelled" ? (
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-[#0040c1]" />
                        )}
                        <span className="text-[#060f26]">
                          {row.status.replace("_", " ")}
                        </span>
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      {row.recordingUrl ? (
                        <a
                          href={row.recordingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eef4ff] hover:bg-[#0040c1] text-[#0040c1] hover:text-white font-semibold transition-colors"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>Watch</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : isTutor ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRecordingModalBooking(row);
                            setRecordingUrlInput(row.recordingUrl || "");
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dce6f8] hover:border-[#0040c1] text-[#060f26] font-semibold transition-colors cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5 text-[#0040c1]" />
                          <span>Attach Replay</span>
                        </button>
                      ) : (
                        <span className="font-mono text-[11px] text-[#97a8c2]">
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tutor Attach Recording Modal */}
      <AnimatePresence>
        {recordingModalBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060f26]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                    Session Recording
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    Attach Recording · {recordingModalBooking.reference}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRecordingModalBooking(null)}
                  aria-label="Close attach recording modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveRecording} className="space-y-4">
                <div>
                  <label
                    htmlFor="recording-url"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    Google Drive / Loom Recording URL
                  </label>
                  <input
                    id="recording-url"
                    type="url"
                    required
                    value={recordingUrlInput}
                    onChange={(e) => setRecordingUrlInput(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs font-mono text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRecordingModalBooking(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingRecording}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {savingRecording ? "Saving..." : "Save & Notify Student"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <HistoryPageInner />
    </Suspense>
  );
}
