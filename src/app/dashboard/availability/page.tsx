"use client";

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Save,
  Plus,
  Trash2,
  CalendarOff,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  computeWeeklyAvailabilitySummary,
  WeeklyDayConfig,
} from "@/lib/dashboard-analytics";

interface DateOverride {
  date: string;
  available: boolean;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

const DEFAULT_WEEK: Record<number, WeeklyDayConfig> = {
  1: { active: true, startTime: "09:00", endTime: "18:00" },
  2: { active: true, startTime: "09:00", endTime: "18:00" },
  3: { active: true, startTime: "09:00", endTime: "18:00" },
  4: { active: true, startTime: "09:00", endTime: "18:00" },
  5: { active: true, startTime: "09:00", endTime: "17:00" },
  6: { active: false, startTime: "10:00", endTime: "14:00" },
  0: { active: false, startTime: "10:00", endTime: "14:00" },
};

const DAY_ROWS = [
  { id: 1, name: "Monday" },
  { id: 2, name: "Tuesday" },
  { id: 3, name: "Wednesday" },
  { id: 4, name: "Thursday" },
  { id: 5, name: "Friday" },
  { id: 6, name: "Saturday" },
  { id: 0, name: "Sunday" },
];

function AvailabilityPageInner() {
  const { user, userData, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && previewParam === "tutor";

  const [schedule, setSchedule] = useState<Record<number, WeeklyDayConfig>>(DEFAULT_WEEK);
  const [overrides, setOverrides] = useState<DateOverride[]>(() =>
    isPreview
      ? [
          {
            date: new Date(Date.now() + 86_400_000 * 6).toISOString().split("T")[0],
            available: false,
            reason: "DELF Oral Examiner Panel",
          },
        ]
      : []
  );
  const [loading, setLoading] = useState(!isPreview);
  const [saving, setSaving] = useState(false);

  // Add override form
  const [overrideDate, setOverrideDate] = useState(() =>
    new Date(Date.now() + 86_400_000 * 3).toISOString().split("T")[0]
  );
  const [overrideReason, setOverrideReason] = useState("");

  useEffect(() => {
    if (isPreview) return;
    if (!authLoading && userData && userData.role !== "tutor") {
      router.replace("/dashboard");
    }
  }, [authLoading, userData, router, isPreview]);

  useEffect(() => {
    if (isPreview) return;
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/tutor/availability");
        if (res.ok) {
          const data = await res.json();
          if (active && data.schedule) setSchedule(data.schedule);
          if (active && Array.isArray(data.overrides)) setOverrides(data.overrides);
        }
      } catch (err) {
        console.error("Failed loading availability:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isPreview]);

  const capacity = useMemo(
    () => computeWeeklyAvailabilitySummary(schedule),
    [schedule]
  );

  const maxDayHours = useMemo(
    () => Math.max(8, ...capacity.dayBars.map((d) => d.hours)),
    [capacity.dayBars]
  );

  const toggleDay = (dayId: number) => {
    setSchedule((prev) => ({
      ...prev,
      [dayId]: {
        ...(prev[dayId] || { active: false, startTime: "09:00", endTime: "17:00" }),
        active: !prev[dayId]?.active,
      },
    }));
  };

  const updateDayTime = (
    dayId: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    setSchedule((prev) => ({
      ...prev,
      [dayId]: {
        ...(prev[dayId] || { active: true, startTime: "09:00", endTime: "17:00" }),
        [field]: value,
      },
    }));
  };

  const handleAddOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideDate) return;
    if (overrides.some((o) => o.date === overrideDate)) {
      toast.error("An override already exists for that date.");
      return;
    }
    setOverrides((prev) => [
      ...prev,
      {
        date: overrideDate,
        available: false,
        reason: overrideReason.trim() || "Unavailable",
      },
    ]);
    setOverrideReason("");
    toast.success(`Blocked ${overrideDate}`);
  };

  const handleSave = async () => {
    if (isPreview) {
      toast.success(
        `Saved ${capacity.totalWeeklyHours}h weekly teaching capacity (${capacity.activeDaysCount} active days)`
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/tutor/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedule, overrides }),
      });
      if (!res.ok) throw new Error();
      toast.success("Availability schedule synced!");
    } catch {
      toast.error("Failed to save availability.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
            Weekly Hours
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
            Availability
          </h1>
        </div>

        <button
          type="button"
          disabled={saving || loading}
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Syncing..." : "Save Schedule"}</span>
        </button>
      </div>

      {/* Live Interactive Weekly Capacity Bar Chart */}
      <CubicleSpatialSurface
        tone="midnight"
        className="rounded-[26px] bg-[#060f26] border border-[#193064] p-6 sm:p-7 text-white"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-4 space-y-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                Weekly Teaching Hours
              </p>
              <div className="flex items-baseline gap-2 mt-1.5">
                <span
                  data-testid="weekly-hours-total"
                  className="font-heading text-5xl font-bold text-white tabular-nums tracking-tight"
                >
                  {capacity.totalWeeklyHours}h
                </span>
                <span className="font-mono text-xs text-[#9cb6e2]">/ week</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#8ba7d6]">
                  Active Days
                </p>
                <p className="font-heading text-2xl font-bold text-white tabular-nums mt-0.5">
                  {capacity.activeDaysCount} / 7
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#8ba7d6]">
                  Max 60m Slots
                </p>
                <p className="font-heading text-2xl font-bold text-[#7ab2ff] tabular-nums mt-0.5">
                  ~{capacity.estimatedMaxSessions}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-7 gap-2.5 sm:gap-4 items-end h-40">
              {capacity.dayBars.map((bar) => {
                const heightPct = bar.active
                  ? Math.max(12, Math.round((bar.hours / maxDayHours) * 100))
                  : 6;
                return (
                  <button
                    key={bar.dayId}
                    type="button"
                    onClick={() => toggleDay(bar.dayId)}
                    aria-label={`Toggle ${bar.label} (${bar.hours} hours)`}
                    className="flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
                  >
                    <span className="font-mono text-[11px] font-semibold text-[#7ab2ff] tabular-nums">
                      {bar.active ? `${bar.hours}h` : "OFF"}
                    </span>
                    <div className="w-full h-24 rounded-xl bg-white/8 p-1 flex items-end overflow-hidden border border-white/10 group-hover:border-[#7ab2ff]/50 transition-colors">
                      <motion.div
                        layout
                        initial={false}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ type: "spring", stiffness: 320, damping: 26 }}
                        className={`w-full rounded-lg ${
                          bar.active ? "bg-[#2970ff]" : "bg-white/15"
                        }`}
                      />
                    </div>
                    <span
                      className={`font-mono text-[11px] uppercase ${
                        bar.active ? "text-white font-semibold" : "text-[#6f89b8]"
                      }`}
                    >
                      {bar.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CubicleSpatialSurface>

      {/* Main Split: Weekly Working Hours + Date Overrides */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mon–Sun Spring Toggles */}
        <div className="lg:col-span-7 bg-white border border-[#dce6f8] rounded-[24px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#ebf1fb]">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#060f26]">
                Recurring Weekly Hours
              </h2>
              <p className="text-xs text-[#6d7f9c] mt-0.5">
                All windows operate in West Africa Time (Africa/Lagos · WAT).
              </p>
            </div>
            <Clock className="w-4 h-4 text-[#0040c1]" />
          </div>

          <div className="divide-y divide-[#eff4fc]">
            {DAY_ROWS.map((day) => {
              const cfg = schedule[day.id] || {
                active: false,
                startTime: "09:00",
                endTime: "17:00",
              };
              return (
                <div
                  key={day.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={cfg.active}
                      aria-label={`Toggle ${day.name}`}
                      onClick={() => toggleDay(day.id)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                        cfg.active
                          ? "bg-[#0040c1] justify-end"
                          : "bg-[#d5e0f2] justify-start"
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{ type: "spring", stiffness: 500, damping: 32 }}
                        className="w-5 h-5 rounded-full bg-white shadow-xs"
                      />
                    </button>
                    <span
                      className={`font-heading text-sm font-bold w-24 ${
                        cfg.active ? "text-[#060f26]" : "text-[#92a3bc]"
                      }`}
                    >
                      {day.name}
                    </span>
                  </div>

                  {cfg.active ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        aria-label={`${day.name} start time`}
                        value={cfg.startTime}
                        onChange={(e) =>
                          updateDayTime(day.id, "startTime", e.target.value)
                        }
                        className="px-3 py-1.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] font-mono text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                      />
                      <span className="font-mono text-xs text-[#7c8fa8]">to</span>
                      <input
                        type="time"
                        aria-label={`${day.name} end time`}
                        value={cfg.endTime}
                        onChange={(e) =>
                          updateDayTime(day.id, "endTime", e.target.value)
                        }
                        className="px-3 py-1.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] font-mono text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                      />
                    </div>
                  ) : (
                    <span className="font-mono text-xs text-[#92a3bc]">
                      Unavailable
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Date Overrides Manager */}
        <div className="lg:col-span-5 bg-white border border-[#dce6f8] rounded-[24px] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#ebf1fb]">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#060f26]">
                Date Exceptions
              </h2>
              <p className="text-xs text-[#6d7f9c] mt-0.5">
                Block specific holidays or examination dates.
              </p>
            </div>
            <CalendarOff className="w-4 h-4 text-[#0040c1]" />
          </div>

          <form onSubmit={handleAddOverride} className="space-y-3">
            <div>
              <label
                htmlFor="override-date"
                className="block text-xs font-semibold text-[#060f26] mb-1.5"
              >
                Date to Block
              </label>
              <input
                id="override-date"
                type="date"
                required
                value={overrideDate}
                onChange={(e) => setOverrideDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] font-mono text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
              />
            </div>

            <div>
              <label
                htmlFor="override-reason"
                className="block text-xs font-semibold text-[#060f26] mb-1.5"
              >
                Label (Optional)
              </label>
              <input
                id="override-reason"
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="e.g. Public holiday or travel day"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#060f26] hover:bg-[#132248] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Blocked Date</span>
            </button>
          </form>

          <div className="space-y-2 pt-2 border-t border-[#ebf1fb]">
            {overrides.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#7c8fa8]">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
                No upcoming blocked dates.
              </div>
            ) : (
              overrides.map((ov) => (
                <div
                  key={ov.date}
                  className="p-3.5 rounded-xl bg-[#f8fbff] border border-[#e3ecfb] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#060f26]">
                      {ov.date}
                    </p>
                    <p className="text-[11px] text-[#6d7f9c] mt-0.5">
                      {ov.reason || "Blocked"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOverrides((prev) => prev.filter((x) => x.date !== ov.date))
                    }
                    aria-label={`Remove block for ${ov.date}`}
                    className="p-2 rounded-lg text-[#7c8fa8] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AvailabilityPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AvailabilityPageInner />
    </Suspense>
  );
}
