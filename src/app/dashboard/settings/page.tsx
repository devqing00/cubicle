"use client";

import React, { Suspense, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSearchParams } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "motion/react";
import {
  Save,
  Globe,
  Video,
  Bell,
  User,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import PhoneInput from "@/components/ui/PhoneInput";
import { getUserLocalTimeZone } from "@/lib/timezone";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import { DEMO_STUDENT_USER, DEMO_TUTOR_USER } from "@/lib/dashboard-analytics";
import type { UserData } from "@/lib/AuthContext";

const TIMEZONES = [
  "Africa/Lagos",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Toronto",
  "America/Chicago",
  "Asia/Dubai",
];

type ProfileWithExtras = Partial<UserData> & {
  meetLink?: string;
  emailNotifications?: boolean;
  whatsappNotifications?: boolean;
};

function SettingsForm({
  activeProfile,
  userUid,
  isPreview,
  isTutor,
}: {
  activeProfile: ProfileWithExtras | null;
  userUid: string | null;
  isPreview: boolean;
  isTutor: boolean;
}) {
  const [displayName, setDisplayName] = useState(
    () => activeProfile?.displayName || activeProfile?.fullName || ""
  );
  const [phone, setPhone] = useState(
    () => activeProfile?.whatsapp || activeProfile?.phoneNumber || "+2348012345678"
  );
  const [targetLanguage, setTargetLanguage] = useState(
    () => activeProfile?.targetLanguage || "French"
  );
  const [experienceLevel, setExperienceLevel] = useState(
    () =>
      activeProfile?.experienceLevel ||
      activeProfile?.level ||
      "Upper Intermediate (B2)"
  );
  const [learningGoal, setLearningGoal] = useState(
    () =>
      activeProfile?.learningGoal ||
      "Achieve effortless boardroom fluency & pass DELF B2 oral defense."
  );
  const [timeZone, setTimeZone] = useState(
    () => activeProfile?.timeZone || getUserLocalTimeZone() || "Africa/Lagos"
  );
  const [meetLink, setMeetLink] = useState(
    () => activeProfile?.meetLink || "https://meet.google.com/cub-studio-main"
  );
  const [emailNotifications, setEmailNotifications] = useState(
    () =>
      typeof activeProfile?.emailNotifications === "boolean"
        ? activeProfile.emailNotifications
        : true
  );
  const [whatsappNotifications, setWhatsappNotifications] = useState(
    () =>
      typeof activeProfile?.whatsappNotifications === "boolean"
        ? activeProfile.whatsappNotifications
        : true
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isPreview) {
      toast.success("Studio profile preferences updated");
      return;
    }

    if (!userUid || !db) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        displayName: displayName.trim(),
        fullName: displayName.trim(),
        phoneNumber: phone,
        whatsapp: phone,
        whatsappNumber: phone,
        timeZone,
        emailNotifications,
        whatsappNotifications,
        updatedAt: new Date().toISOString(),
      };

      if (isTutor) {
        payload.meetLink = meetLink.trim();
      } else {
        payload.targetLanguage = targetLanguage;
        payload.experienceLevel = experienceLevel;
        payload.level = experienceLevel;
        payload.learningGoal = learningGoal.trim();
        payload.learningGoals = learningGoal.trim();
      }

      await updateDoc(doc(db, "users", userUid), payload);
      toast.success("Settings saved cleanly!");
    } catch {
      toast.error("Failed to save profile settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
          Account
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
          Settings
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Reactive Studio Identity Pass */}
        <div className="lg:col-span-4 space-y-4">
          <CubicleSpatialSurface
            tone="midnight"
            enableTilt
            className="rounded-[26px] bg-[#060f26] border border-[#193064] p-6 text-white"
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                {isTutor ? "Tutor Profile" : "Student Profile"}
              </span>
              <Sparkles className="w-4 h-4 text-[#7ab2ff]" />
            </div>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#2970ff] text-white font-heading text-xl font-bold flex items-center justify-center shrink-0">
                {(displayName || "C").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-xl font-bold text-white truncate">
                  {displayName || "Cubicle Member"}
                </h2>
                <p className="font-mono text-[11px] text-[#9cb6e2] truncate">
                  {activeProfile?.email || "member@cubicle.studio"}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8ba7d6]">Role</span>
                <span className="font-mono font-semibold text-white uppercase">
                  {isTutor ? "Lead Tutor" : "Private Student"}
                </span>
              </div>
              {!isTutor && (
                <div className="flex items-center justify-between">
                  <span className="text-[#8ba7d6]">Active Track</span>
                  <span className="font-semibold text-[#7ab2ff]">
                    {targetLanguage}
                  </span>
                </div>
              )}
              {!isTutor && (
                <div className="flex items-center justify-between">
                  <span className="text-[#8ba7d6]">CEFR Target</span>
                  <span className="font-mono text-white">{experienceLevel}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[#8ba7d6]">Timezone</span>
                <span className="font-mono text-white">{timeZone}</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-[11px] text-[#9cb6e2]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Changes reflect live across bookings &amp; reminders</span>
            </div>
          </CubicleSpatialSurface>
        </div>

        {/* Right: Structured Settings Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 space-y-5">
          {/* Personal Information */}
          <div className="bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#ebf1fb]">
              <User className="w-4 h-4 text-[#0040c1]" />
              <h3 className="font-heading text-base font-bold text-[#060f26]">
                Personal Identity
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-name"
                  className="block text-xs font-semibold text-[#060f26] mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-tz"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#060f26] mb-1.5"
                >
                  <Globe className="w-3.5 h-3.5 text-[#0040c1]" />
                  <span>Local Timezone</span>
                </label>
                <select
                  id="settings-tz"
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] font-mono text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                >
                  {Array.from(new Set([timeZone, ...TIMEZONES])).map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#060f26] mb-1.5">
                WhatsApp Number
              </label>
              <PhoneInput value={phone} onChange={setPhone} />
            </div>
          </div>

          {/* Role-Specific Section */}
          {isTutor ? (
            <div className="bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#ebf1fb]">
                <Video className="w-4 h-4 text-[#0040c1]" />
                <h3 className="font-heading text-base font-bold text-[#060f26]">
                  Default Virtual Classroom
                </h3>
              </div>
              <div>
                <label
                  htmlFor="settings-meet"
                  className="block text-xs font-semibold text-[#060f26] mb-1.5"
                >
                  Fallback Google Meet URL
                </label>
                <input
                  id="settings-meet"
                  type="url"
                  value={meetLink}
                  onChange={(e) => setMeetLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] font-mono text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                />
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#ebf1fb]">
                <Sparkles className="w-4 h-4 text-[#0040c1]" />
                <h3 className="font-heading text-base font-bold text-[#060f26]">
                  Language Curriculum Track
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="settings-lang"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    Primary Language
                  </label>
                  <select
                    id="settings-lang"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                  >
                    <option>French</option>
                    <option>Spanish</option>
                    <option>German</option>
                    <option>English</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="settings-level"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    Current CEFR Stage
                  </label>
                  <select
                    id="settings-level"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                  >
                    <option>Beginner (A1)</option>
                    <option>Elementary (A2)</option>
                    <option>Intermediate (B1)</option>
                    <option>Upper Intermediate (B2)</option>
                    <option>Advanced (C1)</option>
                  </select>
                </div>
              </div>
              <div>
                <label
                  htmlFor="settings-goal"
                  className="block text-xs font-semibold text-[#060f26] mb-1.5"
                >
                  Learning Goals
                </label>
                <textarea
                  id="settings-goal"
                  rows={3}
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                />
              </div>
            </div>
          )}

          {/* Notification Switches */}
          <div className="bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#ebf1fb]">
              <Bell className="w-4 h-4 text-[#0040c1]" />
              <h3 className="font-heading text-base font-bold text-[#060f26]">
                Session Alerts &amp; Reminders
              </h3>
            </div>

            {[
              {
                label: "Email confirmations & replay links",
                desc: "Receive calendar invites and cloud recording notices via email.",
                checked: emailNotifications,
                onToggle: () => setEmailNotifications((v) => !v),
              },
              {
                label: "WhatsApp 30-minute class reminders",
                desc: "Quick pre-session room ping on WhatsApp before class starts.",
                checked: whatsappNotifications,
                onToggle: () => setWhatsappNotifications((v) => !v),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 py-1"
              >
                <div>
                  <p className="text-xs font-semibold text-[#060f26]">{item.label}</p>
                  <p className="text-[11px] text-[#6d7f9c] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.checked}
                  aria-label={item.label}
                  onClick={item.onToggle}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer flex items-center ${
                    item.checked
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
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SettingsPageInner() {
  const { user, userData } = useAuth();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && (previewParam === "student" || previewParam === "tutor");
  const isTutor = userData ? userData.role === "tutor" : previewParam === "tutor";

  const seedUser = isTutor ? DEMO_TUTOR_USER : DEMO_STUDENT_USER;
  const activeProfile: ProfileWithExtras | null =
    (userData as ProfileWithExtras | null) || (isPreview ? seedUser : null);

  const formKey = `${activeProfile?.uid || "guest"}-${isTutor ? "tutor" : "student"}`;

  return (
    <SettingsForm
      key={formKey}
      activeProfile={activeProfile}
      userUid={user?.uid || null}
      isPreview={isPreview}
      isTutor={isTutor}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SettingsPageInner />
    </Suspense>
  );
}
