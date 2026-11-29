"use client";

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  Search,
  Edit3,
  StickyNote,
  History,
  CalendarPlus,
  Trash2,
  X,
  Phone,
  GraduationCap,
} from "lucide-react";
import { toast } from "sonner";
import PhoneInput from "@/components/ui/PhoneInput";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { sendAppNotification } from "@/lib/notifications";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  computeStudentCohortBreakdown,
  createDemoStudents,
  createDemoTutorBookings,
  formatNairaCompact,
  formatNairaFull,
  getBookingPriceNgn,
  DemoStudentProfile,
  DashboardBooking,
} from "@/lib/dashboard-analytics";

interface StudentRecord extends Omit<DemoStudentProfile, "role"> {
  role?: string;
  phoneNumber?: string;
}

function StudentsPageInner() {
  const { user, userData, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && previewParam === "tutor";

  const [students, setStudents] = useState<StudentRecord[]>(() =>
    isPreview ? createDemoStudents() : []
  );
  const [bookings, setBookings] = useState<DashboardBooking[]>(() =>
    isPreview ? createDemoTutorBookings() : []
  );
  const [loading, setLoading] = useState(!isPreview);
  const [searchQuery, setSearchQuery] = useState("");
  const [languageFilter, setLanguageFilter] = useState("All");

  // Modal 1: Edit Profile
  const [editTarget, setEditTarget] = useState<StudentRecord | null>(null);
  const [editName, setEditName] = useState("");
  const [editLang, setEditLang] = useState("French");
  const [editLevel, setEditLevel] = useState("Intermediate (B1)");
  const [editPhone, setEditPhone] = useState("");
  const [editGoal, setEditGoal] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Modal 2: Private Tutor Notes
  const [notesTarget, setNotesTarget] = useState<StudentRecord | null>(null);
  const [notesText, setNotesText] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // Modal 3: Booking History Inspector
  const [historyTarget, setHistoryTarget] = useState<StudentRecord | null>(null);

  // Modal 4: Manual Schedule on Behalf
  const [scheduleTarget, setScheduleTarget] = useState<StudentRecord | null>(null);
  const [schedDate, setSchedDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [schedTime, setSchedTime] = useState("15:00");
  const [schedTier, setSchedTier] = useState<"trial" | "standard" | "intensive">("standard");
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Modal 5: Delete Student
  const [deleteTarget, setDeleteTarget] = useState<StudentRecord | null>(null);
  const [deletingStudent, setDeletingStudent] = useState(false);

  useEffect(() => {
    if (isPreview) return;
    if (!authLoading && userData && userData.role !== "tutor") {
      router.replace("/dashboard");
    }
  }, [authLoading, userData, router, isPreview]);

  useEffect(() => {
    if (isPreview || !db || !userData || userData.role !== "tutor") return;

    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      const list = snap.docs
        .map((d) => ({ uid: d.id, ...d.data() }) as StudentRecord)
        .filter((u) => u.role !== "tutor");
      setStudents(list);
      setLoading(false);
    });

    const unsubBookings = onSnapshot(collection(db, "bookings"), (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as DashboardBooking[];
      setBookings(list);
    });

    return () => {
      unsubUsers();
      unsubBookings();
    };
  }, [userData, isPreview]);

  const studentStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { total: number; completed: number; spend: number; items: DashboardBooking[] }
    >();
    for (const b of bookings) {
      const entry = map.get(b.studentId) || {
        total: 0,
        completed: 0,
        spend: 0,
        items: [],
      };
      entry.total += 1;
      if (b.status === "completed") entry.completed += 1;
      if (b.status === "completed" || b.status === "paid") {
        entry.spend += getBookingPriceNgn(b.tier);
      }
      entry.items.push(b);
      map.set(b.studentId, entry);
    }
    return map;
  }, [bookings]);

  const cohortBreakdown = useMemo(
    () => computeStudentCohortBreakdown(students),
    [students]
  );

  const summaryKpis = useMemo(() => {
    const totalStudents = students.length;
    const totalCompleted = bookings.filter((b) => b.status === "completed").length;
    const totalRevenue = bookings
      .filter((b) => b.status === "completed" || b.status === "paid")
      .reduce((sum, b) => sum + getBookingPriceNgn(b.tier), 0);
    const activeTracks = cohortBreakdown.length;
    return { totalStudents, totalCompleted, totalRevenue, activeTracks };
  }, [students, bookings, cohortBreakdown]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (
        languageFilter !== "All" &&
        (s.targetLanguage || "General") !== languageFilter
      ) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (s.displayName || s.fullName || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.targetLanguage || "").toLowerCase().includes(q) ||
        (s.level || s.experienceLevel || "").toLowerCase().includes(q)
      );
    });
  }, [students, languageFilter, searchQuery]);

  const openEditModal = (s: StudentRecord) => {
    setEditTarget(s);
    setEditName(s.displayName || s.fullName || "");
    setEditLang(s.targetLanguage || "French");
    setEditLevel(s.experienceLevel || s.level || "Intermediate (B1)");
    setEditPhone(s.whatsapp || s.phoneNumber || "");
    setEditGoal(s.learningGoal || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    if (isPreview) {
      setStudents((prev) =>
        prev.map((s) =>
          s.uid === editTarget.uid
            ? {
                ...s,
                displayName: editName,
                fullName: editName,
                targetLanguage: editLang,
                experienceLevel: editLevel,
                whatsapp: editPhone,
                learningGoal: editGoal,
              }
            : s
        )
      );
      setEditTarget(null);
      toast.success(`Updated ${editName}'s profile`);
      return;
    }

    setSavingEdit(true);
    try {
      await updateDoc(doc(db, "users", editTarget.uid), {
        displayName: editName,
        fullName: editName,
        targetLanguage: editLang,
        experienceLevel: editLevel,
        whatsapp: editPhone,
        phoneNumber: editPhone,
        learningGoal: editGoal,
      });
      await sendAppNotification({
        userId: editTarget.uid,
        title: "Profile Updated by Tutor",
        message: "Your language track details were updated by your Cubicle coach.",
        type: "system",
        link: "/dashboard/settings",
      });
      toast.success("Student profile updated!");
      setEditTarget(null);
    } catch {
      toast.error("Failed to save profile changes.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesTarget) return;

    if (isPreview) {
      setStudents((prev) =>
        prev.map((s) =>
          s.uid === notesTarget.uid ? { ...s, tutorNotes: notesText } : s
        )
      );
      setNotesTarget(null);
      toast.success(`Saved coaching notes for ${notesTarget.displayName}`);
      return;
    }

    setSavingNotes(true);
    try {
      await updateDoc(doc(db, "users", notesTarget.uid), {
        tutorNotes: notesText,
      });
      toast.success("Private tutor notes saved!");
      setNotesTarget(null);
    } catch {
      toast.error("Failed to update notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleScheduleForStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleTarget || !schedDate || !schedTime) return;

    const formatted = `${schedDate} · ${schedTime} WAT`;

    if (isPreview) {
      const created: DashboardBooking = {
        id: `tut-bk-${Date.now()}`,
        studentId: scheduleTarget.uid,
        studentName: scheduleTarget.displayName,
        reference: `CUB-${Math.floor(8700 + Math.random() * 200)}`,
        tier: schedTier,
        status: "confirmed",
        formattedSchedule: formatted,
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [created, ...prev]);
      setScheduleTarget(null);
      toast.success(`Scheduled ${scheduleTarget.displayName} for ${formatted}`);
      return;
    }

    setSavingSchedule(true);
    try {
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: scheduleTarget.uid,
          studentName: scheduleTarget.displayName || scheduleTarget.fullName,
          studentEmail: scheduleTarget.email,
          tier: schedTier,
          scheduledDate: schedDate,
          scheduledTime: schedTime,
          formattedSchedule: formatted,
          timeZone: "Africa/Lagos",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to book session");
      }
      await sendAppNotification({
        userId: scheduleTarget.uid,
        title: "New Session Scheduled by Tutor",
        message: `Your coach scheduled a ${schedTier} session for ${formatted}.`,
        type: "booking",
        link: "/dashboard/schedule",
      });
      toast.success(`Session scheduled for ${scheduleTarget.displayName}`);
      setScheduleTarget(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not create session");
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;

    if (isPreview) {
      setStudents((prev) => prev.filter((s) => s.uid !== target.uid));
      setDeleteTarget(null);
      toast.success(`Removed ${target.displayName} from directory`);
      return;
    }

    setDeletingStudent(true);
    try {
      const res = await fetch("/api/tutor/students/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: target.uid }),
      });
      if (!res.ok) throw new Error();
      toast.success("Student account removed.");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to remove student.");
    } finally {
      setDeletingStudent(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
          Students
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
          Student Directory
        </h1>
      </div>

      {/* 4-Metric Hairline KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Students", value: summaryKpis.totalStudents, sub: "Enrolled roster" },
          { label: "Completed Lessons", value: summaryKpis.totalCompleted, sub: "Across cohort" },
          {
            label: "Recognized Tuition",
            value: formatNairaCompact(summaryKpis.totalRevenue),
            sub: "Paid + completed",
          },
          { label: "Language Tracks", value: summaryKpis.activeTracks, sub: "Active curricula" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-[#dce6f8] rounded-2xl p-5"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6d7f9c]">
              {kpi.label}
            </p>
            <p className="font-heading text-3xl font-bold text-[#060f26] mt-2 tabular-nums">
              {kpi.value}
            </p>
            <p className="text-[11px] text-[#7c8fa8] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Interactive Cohort Language Distribution Bar */}
      <CubicleSpatialSurface
        tone="midnight"
        className="rounded-[24px] bg-[#060f26] border border-[#193064] p-5 sm:p-6 text-white"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
              Languages Taught
            </p>
            <h2 className="font-heading text-lg font-bold text-white mt-0.5">
              Click a language segment to filter students
            </h2>
          </div>
          {languageFilter !== "All" && (
            <button
              type="button"
              onClick={() => setLanguageFilter("All")}
              className="text-xs font-mono text-[#7ab2ff] hover:text-white cursor-pointer self-start sm:self-auto"
            >
              Reset filter ({languageFilter}) ×
            </button>
          )}
        </div>

        {/* Stacked Interactive Bar */}
        <div className="h-4 w-full rounded-full bg-white/10 overflow-hidden flex gap-1 p-0.5">
          {cohortBreakdown.map((seg) => {
            const active = languageFilter === seg.language;
            return (
              <button
                key={seg.language}
                type="button"
                onClick={() =>
                  setLanguageFilter((prev) =>
                    prev === seg.language ? "All" : seg.language
                  )
                }
                aria-label={`Filter by ${seg.language} (${seg.count} students)`}
                style={{
                  width: `${Math.max(8, seg.percent)}%`,
                  backgroundColor: seg.color,
                }}
                className={`h-full rounded-full transition-all cursor-pointer ${
                  languageFilter !== "All" && !active ? "opacity-35" : "opacity-100"
                }`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
          {cohortBreakdown.map((seg) => (
            <button
              key={seg.language}
              type="button"
              onClick={() =>
                setLanguageFilter((prev) =>
                  prev === seg.language ? "All" : seg.language
                )
              }
              className={`inline-flex items-center gap-2 text-xs font-mono transition-opacity cursor-pointer ${
                languageFilter !== "All" && languageFilter !== seg.language
                  ? "opacity-45"
                  : "opacity-100"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-xs"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-white font-semibold">{seg.language}</span>
              <span className="text-[#9cb6e2] tabular-nums">
                {seg.count} ({seg.percent}%)
              </span>
            </button>
          ))}
        </div>
      </CubicleSpatialSurface>

      {/* Search Bar */}
      <div className="bg-white border border-[#dce6f8] rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student name, email, language, or CEFR level..."
            aria-label="Search students"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#f6f9ff] border border-[#dce6f8] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
          />
        </div>
        <span className="font-mono text-xs text-[#6d7f9c] tabular-nums px-1">
          {filteredStudents.length} of {students.length} shown
        </span>
      </div>

      {/* Directory Table */}
      <div className="bg-white border border-[#dce6f8] rounded-[24px] overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-[#f6f9ff] animate-pulse" />
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-8 h-8 text-[#0040c1] mx-auto mb-3" />
            <p className="font-heading text-base font-bold text-[#060f26]">
              No students match your criteria
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e5edf9] bg-[#f8fbff] font-mono text-[10px] uppercase tracking-[0.16em] text-[#6d7f9c]">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">Track &amp; CEFR</th>
                  <th className="py-3.5 px-4">Sessions</th>
                  <th className="py-3.5 px-4">Spend</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3fb] text-xs">
                {filteredStudents.map((s) => {
                  const st = studentStatsMap.get(s.uid) || {
                    total: 0,
                    completed: 0,
                    spend: 0,
                    items: [],
                  };
                  return (
                    <tr key={s.uid} className="hover:bg-[#f9fbff] transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#060f26] text-white font-heading text-xs font-bold flex items-center justify-center shrink-0">
                            {(s.displayName || s.email || "S").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-heading text-sm font-bold text-[#060f26] truncate">
                              {s.displayName || s.fullName}
                            </p>
                            <p className="font-mono text-[11px] text-[#6d7f9c] truncate">
                              {s.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-[#060f26]">
                          {s.targetLanguage || "General"}
                        </p>
                        <p className="font-mono text-[11px] text-[#0040c1]">
                          {s.experienceLevel || s.level || "B1"}
                        </p>
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-[#060f26]">
                        <span className="font-bold">{st.completed}</span>
                        <span className="text-[#7c8fa8]"> / {st.total}</span>
                      </td>
                      <td className="py-4 px-4 font-mono font-semibold text-[#060f26] tabular-nums">
                        {formatNairaFull(st.spend)}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setNotesTarget(s);
                              setNotesText(s.tutorNotes || "");
                            }}
                            aria-label={`Private notes for ${s.displayName}`}
                            className="p-2 rounded-lg border border-[#dce6f8] hover:border-[#0040c1] text-[#556987] hover:text-[#0040c1] transition-colors cursor-pointer"
                          >
                            <StickyNote className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            aria-label={`Edit profile for ${s.displayName}`}
                            className="p-2 rounded-lg border border-[#dce6f8] hover:border-[#0040c1] text-[#556987] hover:text-[#0040c1] transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryTarget(s)}
                            aria-label={`View booking history for ${s.displayName}`}
                            className="p-2 rounded-lg border border-[#dce6f8] hover:border-[#0040c1] text-[#556987] hover:text-[#0040c1] transition-colors cursor-pointer"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setScheduleTarget(s)}
                            aria-label={`Schedule lesson for ${s.displayName}`}
                            className="p-2 rounded-lg bg-[#eef4ff] hover:bg-[#0040c1] text-[#0040c1] hover:text-white transition-colors cursor-pointer"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(s)}
                            aria-label={`Delete ${s.displayName}`}
                            className="p-2 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal 1: Edit Student Profile */}
      <AnimatePresence>
        {editTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060f26]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                    Student Profile
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    Edit {editTarget.displayName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  aria-label="Close edit modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label htmlFor="edit-name" className="block text-xs font-semibold text-[#060f26] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="edit-lang" className="block text-xs font-semibold text-[#060f26] mb-1.5">
                      Language Track
                    </label>
                    <select
                      id="edit-lang"
                      value={editLang}
                      onChange={(e) => setEditLang(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                    >
                      <option>French</option>
                      <option>Spanish</option>
                      <option>German</option>
                      <option>English</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="edit-level" className="block text-xs font-semibold text-[#060f26] mb-1.5">
                      CEFR Level
                    </label>
                    <input
                      id="edit-level"
                      type="text"
                      value={editLevel}
                      onChange={(e) => setEditLevel(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                    />
                  </div>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#060f26] mb-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#0040c1]" />
                    <span>WhatsApp / Phone</span>
                  </label>
                  <PhoneInput value={editPhone} onChange={setEditPhone} />
                </div>
                <div>
                  <label htmlFor="edit-goal" className="block text-xs font-semibold text-[#060f26] mb-1.5">
                    Learning Goal
                  </label>
                  <textarea
                    id="edit-goal"
                    rows={2}
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditTarget(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingEdit ? "Saving..." : "Save Profile"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 2: Private Tutor Notes */}
      <AnimatePresence>
        {notesTarget && (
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
                    Private Coaching Notes
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    {notesTarget.displayName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesTarget(null)}
                  aria-label="Close notes modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSaveNotes} className="space-y-4">
                <textarea
                  rows={5}
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  aria-label="Private tutor notes"
                  placeholder="Track pronunciation focus, exam readiness, or custom drills..."
                  className="w-full px-3.5 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] leading-relaxed focus:outline-none focus:border-[#0040c1]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setNotesTarget(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingNotes}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingNotes ? "Saving..." : "Save Notes"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 3: Booking History Inspector */}
      <AnimatePresence>
        {historyTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060f26]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-4 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                    Booking History
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    {historyTarget.displayName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryTarget(null)}
                  aria-label="Close history modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5">
                {(studentStatsMap.get(historyTarget.uid)?.items || []).length === 0 ? (
                  <p className="text-xs text-[#6d7f9c] py-6 text-center">
                    No sessions logged for this student yet.
                  </p>
                ) : (
                  (studentStatsMap.get(historyTarget.uid)?.items || []).map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-xl bg-[#f8fbff] border border-[#e3ecfb] flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#060f26]">{b.reference}</p>
                        <p className="text-[#556987] mt-0.5">{b.formattedSchedule}</p>
                      </div>
                      <span className="font-mono text-[11px] uppercase font-semibold text-[#0040c1]">
                        {b.status.replace("_", " ")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 4: Manual Schedule on Behalf */}
      <AnimatePresence>
        {scheduleTarget && (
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
                    Book on Behalf
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    {scheduleTarget.displayName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleTarget(null)}
                  aria-label="Close schedule modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleScheduleForStudent} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sched-date" className="block text-xs font-semibold text-[#060f26] mb-1.5">
                      Date
                    </label>
                    <input
                      id="sched-date"
                      type="date"
                      required
                      value={schedDate}
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs font-mono text-[#060f26]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sched-time" className="block text-xs font-semibold text-[#060f26] mb-1.5">
                      Time (WAT)
                    </label>
                    <input
                      id="sched-time"
                      type="time"
                      required
                      value={schedTime}
                      onChange={(e) => setSchedTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs font-mono text-[#060f26]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="sched-tier" className="flex items-center gap-1.5 text-xs font-semibold text-[#060f26] mb-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#0040c1]" />
                    <span>Lesson Tier</span>
                  </label>
                  <select
                    id="sched-tier"
                    value={schedTier}
                    onChange={(e) =>
                      setSchedTier(e.target.value as "trial" | "standard" | "intensive")
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                  >
                    <option value="trial">Discovery Trial (30m)</option>
                    <option value="standard">Standard 60m (₦15,000)</option>
                    <option value="intensive">Intensive 90m (₦25,000)</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setScheduleTarget(null)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSchedule}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingSchedule ? "Scheduling..." : "Confirm Session"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 5: Delete Student Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.displayName || "student"}?`}
        description="This removes the student record from your active directory."
        confirmText="Delete Student"
        variant="danger"
        loading={deletingStudent}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default function StudentsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <StudentsPageInner />
    </Suspense>
  );
}
