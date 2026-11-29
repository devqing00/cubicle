"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar as CalendarIcon,
  Check,
  Sparkles,
  Globe,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { formatDualTime, getUserLocalTimeZone } from "@/lib/timezone";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

export interface SelectedSlotPayload {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  formattedDate: string;
}

interface DaySchedule {
  active: boolean;
  startTime: string;
  endTime: string;
}

interface DateOverride {
  date: string;
  available: boolean;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

interface NativeSchedulerProps {
  selectedTier: "trial" | "standard" | "intensive";
  onSelectSlot: (slot: SelectedSlotPayload) => void;
  onBack: () => void;
  loading?: boolean;
  previewMode?: boolean;
}

const DEFAULT_SCHEDULE: Record<number, DaySchedule> = {
  1: { active: true, startTime: "09:00", endTime: "18:00" },
  2: { active: true, startTime: "09:00", endTime: "18:00" },
  3: { active: true, startTime: "09:00", endTime: "18:00" },
  4: { active: true, startTime: "09:00", endTime: "18:00" },
  5: { active: true, startTime: "09:00", endTime: "17:00" },
  6: { active: true, startTime: "10:00", endTime: "15:00" },
  0: { active: false, startTime: "10:00", endTime: "14:00" },
};

const TIER_META: Record<
  "trial" | "standard" | "intensive",
  { label: string; duration: string; price: string }
> = {
  trial: { label: "Discovery Trial", duration: "30 min", price: "₦0" },
  standard: { label: "Standard 1-on-1", duration: "60 min", price: "₦15,000" },
  intensive: { label: "Intensive Coaching", duration: "90 min", price: "₦25,000" },
};

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function generateTimeSlots(startTime: string, endTime: string): string[] {
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);
  if (Number.isNaN(startH) || Number.isNaN(endH)) return [];

  const slots: string[] = [];
  let currentMinutes = startH * 60 + (startM || 0);
  const endMinutes = endH * 60 + (endM || 0);

  while (currentMinutes + 60 <= endMinutes) {
    const h = Math.floor(currentMinutes / 60);
    const m = currentMinutes % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    currentMinutes += 60;
  }
  return slots;
}

export default function NativeScheduler({
  selectedTier,
  onSelectSlot,
  onBack,
  loading = false,
  previewMode = false,
}: NativeSchedulerProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    if (tomorrow.getDay() === 0) tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<Record<number, DaySchedule>>(DEFAULT_SCHEDULE);
  const [overrides, setOverrides] = useState<DateOverride[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>(() =>
    previewMode ? ["11:00", "14:00"] : []
  );
  const [loadingAvailability, setLoadingAvailability] = useState(!previewMode);

  const selectedIsoDate = useMemo(() => toIsoDate(selectedDate), [selectedDate]);
  const localTz = useMemo(() => getUserLocalTimeZone(), []);
  const tierInfo = TIER_META[selectedTier];

  // Fetch tutor availability from backend API
  useEffect(() => {
    if (previewMode) return;
    let active = true;
    const loadAvailability = async () => {
      try {
        const res = await fetch("/api/tutor/availability");
        if (res.ok) {
          const data = await res.json();
          if (active && data.schedule) setSchedule(data.schedule);
          if (active && Array.isArray(data.overrides)) setOverrides(data.overrides);
        }
      } catch (err) {
        console.error("Failed to fetch availability:", err);
      } finally {
        if (active) setLoadingAvailability(false);
      }
    };
    loadAvailability();
    return () => {
      active = false;
    };
  }, [previewMode]);

  // Listen to real-time bookings for conflict prevention
  useEffect(() => {
    if (previewMode || !db) return;

    const q = query(
      collection(db, "bookings"),
      where("scheduledDate", "==", selectedIsoDate)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const taken = snapshot.docs
          .map((docSnap) => docSnap.data())
          .filter((b) => b.status !== "cancelled")
          .map((b) => String(b.scheduledTime || ""))
          .filter(Boolean);
        setBookedSlots(taken);
      },
      (err) => {
        console.error("Error watching slot availability:", err);
      }
    );

    return () => unsubscribe();
  }, [selectedIsoDate, previewMode]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [viewMonth]);

  const isDateAvailable = (d: Date): boolean => {
    if (d < today) return false;
    const iso = toIsoDate(d);
    const override = overrides.find((o) => o.date === iso);
    if (override) return override.available;
    const dayCfg = schedule[d.getDay()];
    return Boolean(dayCfg && dayCfg.active);
  };

  const daySlots = useMemo(() => {
    const override = overrides.find((o) => o.date === selectedIsoDate);
    if (override) {
      if (!override.available) return [];
      return generateTimeSlots(
        override.startTime || "09:00",
        override.endTime || "17:00"
      );
    }
    const dayCfg = schedule[selectedDate.getDay()];
    if (!dayCfg || !dayCfg.active) return [];
    return generateTimeSlots(dayCfg.startTime, dayCfg.endTime);
  }, [overrides, schedule, selectedDate, selectedIsoDate]);

  const openSlotCount = useMemo(
    () => daySlots.filter((slot) => !bookedSlots.includes(slot)).length,
    [daySlots, bookedSlots]
  );

  const formattedSelectedDate = useMemo(
    () =>
      selectedDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    [selectedDate]
  );

  const selectedDualTime = useMemo(() => {
    if (!selectedTime) return null;
    return formatDualTime(selectedIsoDate, selectedTime, localTz);
  }, [selectedIsoDate, selectedTime, localTz]);

  const handleConfirm = () => {
    if (!selectedTime) return;
    const dual = formatDualTime(selectedIsoDate, selectedTime, localTz);
    onSelectSlot({
      date: selectedIsoDate,
      time: selectedTime,
      formattedDate: `${formattedSelectedDate} · ${dual.watFormatted}`,
    });
  };

  const prevMonth = () => {
    const candidate = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
    const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    if (candidate >= minMonth) setViewMonth(candidate);
  };

  const nextMonth = () => {
    setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1));
  };

  return (
    <div className="space-y-6">
      {/* Studio Step Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#556987] hover:text-[#0040c1] transition-colors mb-3 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Change session tier</span>
          </button>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0040c1] mb-1">
            Step 2 · Pick a Time
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#060f26]">
            Select date &amp; time slot
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#556987] font-mono">
          <Globe className="w-3.5 h-3.5 text-[#0040c1]" />
          <span>Africa/Lagos (WAT)</span>
          {localTz !== "Africa/Lagos" && (
            <span className="text-[#8898b0]">· Local {localTz}</span>
          )}
        </div>
      </div>

      {/* Main 12-Col Tactile Scheduler Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Month Calendar Surface */}
        <div className="lg:col-span-5 bg-white border border-[#dce6f8] rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="font-heading text-lg font-bold text-[#060f26]">
                {viewMonth.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <p className="text-[11px] text-[#6d7f9c] font-mono mt-0.5">
                Available days highlighted
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Previous month"
                className="w-9 h-9 rounded-xl border border-[#dce6f8] flex items-center justify-center text-[#060f26] hover:bg-[#f6f9ff] hover:border-[#0040c1]/40 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                className="w-9 h-9 rounded-xl border border-[#dce6f8] flex items-center justify-center text-[#060f26] hover:bg-[#f6f9ff] hover:border-[#0040c1]/40 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div
                key={d}
                className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#7c8fa8] py-1.5"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const iso = toIsoDate(day);
              const available = isDateAvailable(day);
              const isSelected = iso === selectedIsoDate;
              const isToday = iso === toIsoDate(today);

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={!available}
                  onClick={() => {
                    setSelectedDate(day);
                    setSelectedTime(null);
                  }}
                  aria-label={day.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                  aria-pressed={isSelected}
                  className={`relative aspect-square rounded-xl flex flex-col items-center justify-center font-mono text-xs font-semibold transition-all ${
                    !available
                      ? "text-[#c0cde0] cursor-not-allowed"
                      : isSelected
                        ? "text-white cursor-pointer"
                        : "text-[#060f26] hover:bg-[#eef4ff] cursor-pointer"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="scheduler-active-day"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#0040c1]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums">{day.getDate()}</span>
                  {available && !isSelected && (
                    <span
                      className={`relative z-10 w-1 h-1 rounded-full mt-0.5 ${
                        isToday ? "bg-[#0040c1]" : "bg-[#9ab8f5]"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-[#e9effa] flex items-center justify-between text-[11px] text-[#6d7f9c]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0040c1]" />
              Selected Day
            </span>
            <span className="font-mono tabular-nums">
              {openSlotCount} open slots
            </span>
          </div>
        </div>

        {/* Center: Live Slot Matrix */}
        <div className="lg:col-span-4 bg-white border border-[#dce6f8] rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#0040c1]">
                Available Times
              </p>
              <h3 className="font-heading text-base font-bold text-[#060f26] mt-0.5">
                {formattedSelectedDate}
              </h3>
            </div>
            <Clock className="w-4 h-4 text-[#0040c1]" />
          </div>

          {loadingAvailability ? (
            <div className="grid grid-cols-2 gap-2.5 py-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-14 rounded-xl bg-[#f1f5fc] animate-pulse"
                />
              ))}
            </div>
          ) : daySlots.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-2xl bg-[#f6f9ff] border border-[#e3ecfb]">
              <AlertCircle className="w-6 h-6 text-[#6d7f9c] mx-auto mb-2" />
              <p className="font-heading text-sm font-semibold text-[#060f26]">
                No teaching hours on this day
              </p>
              <p className="text-xs text-[#6d7f9c] mt-1">
                Pick another highlighted date on the calendar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {daySlots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const isPicked = selectedTime === slot;
                const dual = formatDualTime(selectedIsoDate, slot, localTz);

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setSelectedTime(slot)}
                    aria-pressed={isPicked}
                    className={`group relative rounded-xl px-3.5 py-3 text-left border transition-all ${
                      isBooked
                        ? "border-[#ebeff7] bg-[#f8fafd] text-[#a3b2c9] cursor-not-allowed line-through"
                        : isPicked
                          ? "border-[#0040c1] bg-[#0040c1] text-white cursor-pointer"
                          : "border-[#dce6f8] bg-white text-[#060f26] hover:border-[#0040c1] hover:bg-[#f6f9ff] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-sm font-bold tabular-nums">
                        {slot}
                      </span>
                      {isPicked ? (
                        <Check className="w-3.5 h-3.5 text-white shrink-0" />
                      ) : isBooked ? (
                        <span className="text-[10px] font-mono uppercase no-underline">
                          Taken
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-[#7c8fa8] group-hover:text-[#0040c1]">
                          WAT
                        </span>
                      )}
                    </div>
                    {dual.isDifferent && !isBooked && (
                      <p
                        className={`text-[10px] font-mono mt-1 truncate ${
                          isPicked ? "text-blue-100" : "text-[#6d7f9c]"
                        }`}
                      >
                        {dual.localFormatted}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Midnight Studio Reservation Summary */}
        <div className="lg:col-span-3">
          <CubicleSpatialSurface
            tone="midnight"
            enableTilt
            className="rounded-[24px] bg-[#060f26] text-white p-6 border border-[#193064]"
          >
            <div className="flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#7ab2ff]">
                    Booking Summary
                  </span>
                  <Sparkles className="w-4 h-4 text-[#7ab2ff]" />
                </div>

                <h3 className="font-heading text-xl font-bold text-white">
                  {tierInfo.label}
                </h3>
                <p className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">
                  {tierInfo.price}
                </p>
                <p className="text-xs text-[#9cb6e2] mt-1">
                  {tierInfo.duration} private 1-on-1 video room
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#8ba7d6]">Date</span>
                  <span className="font-medium text-right text-white">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#8ba7d6]">Time (WAT)</span>
                  <span className="font-mono font-semibold text-right text-white tabular-nums">
                    {selectedDualTime ? selectedDualTime.watFormatted : "Pick a slot"}
                  </span>
                </div>
                {selectedDualTime?.isDifferent && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[#8ba7d6]">Your Time</span>
                    <span className="font-mono text-right text-[#7ab2ff] tabular-nums">
                      {selectedDualTime.localFormatted}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <AnimatePresence mode="wait">
                  <motion.button
                    key={selectedTime ? "ready" : "disabled"}
                    type="button"
                    disabled={!selectedTime || loading}
                    onClick={handleConfirm}
                    whileTap={selectedTime && !loading ? { scale: 0.98 } : undefined}
                    className={`w-full py-3.5 px-4 rounded-xl font-body text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      selectedTime && !loading
                        ? "bg-[#2970ff] hover:bg-[#1d5ee6] text-white cursor-pointer"
                        : "bg-white/10 text-white/45 cursor-not-allowed"
                    }`}
                  >
                    {loading ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>Provisioning room...</span>
                      </>
                    ) : (
                      <>
                        <CalendarIcon className="w-3.5 h-3.5" />
                        <span>
                          {selectedTier === "trial"
                            ? "Confirm Free Trial"
                            : "Reserve & Continue"}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </motion.button>
                </AnimatePresence>

                <div className="flex items-center gap-2 text-[11px] text-[#8ba7d6]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7ab2ff] shrink-0" />
                  <span>Instant Google Meet link &amp; free 24h reschedule</span>
                </div>
              </div>
            </div>
          </CubicleSpatialSurface>
        </div>
      </div>
    </div>
  );
}
