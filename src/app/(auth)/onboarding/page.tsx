"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { motion } from "motion/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import PhoneInput from "@/components/ui/PhoneInput";
import Logo from "@/components/ui/Logo";

const TRACKS = [
  { id: "French", code: "FR", hint: "DELF · TEF" },
  { id: "Spanish", code: "ES", hint: "DELE · Fluency" },
  { id: "German", code: "DE", hint: "Goethe · Career" },
  { id: "English", code: "EN", hint: "IELTS · Executive" },
];

const CEFR_LEVELS = [
  { code: "A1", full: "Beginner (A1)" },
  { code: "A2", full: "Elementary (A2)" },
  { code: "B1", full: "Intermediate (B1)" },
  { code: "B2", full: "Upper-Intermediate (B2)" },
  { code: "C1", full: "Advanced (C1)" },
  { code: "C2", full: "Fluent / Native (C2)" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, userData, refreshUserData } = useAuth();

  useEffect(() => {
    if (userData?.role === "tutor" || userData?.onboardingComplete) {
      router.push("/dashboard");
    }
  }, [userData, router]);

  const [targetLanguage, setTargetLanguage] = useState("French");
  const [experienceLevel, setExperienceLevel] = useState("Intermediate (B1)");
  const [age, setAge] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [learningGoals, setLearningGoals] = useState("");
  const [loading, setLoading] = useState(false);

  const readinessPercent = useMemo(() => {
    let filled = 2; // targetLanguage + experienceLevel preselected
    if (age.trim()) filled += 1;
    if (phoneNumber.trim().length >= 8) filled += 1;
    if (learningGoals.trim().length >= 6) filled += 1;
    return Math.round((filled / 5) * 100);
  }, [age, phoneNumber, learningGoals]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in first to complete your student profile.");
      return;
    }

    if (!age || !learningGoals || !phoneNumber) {
      toast.error("Please fill in all fields to complete your profile setup.");
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        targetLanguage,
        experienceLevel,
        level: experienceLevel,
        age: parseInt(age, 10),
        whatsapp: phoneNumber.trim(),
        whatsappNumber: phoneNumber.trim(),
        phoneNumber: phoneNumber.trim(),
        learningGoal: learningGoals.trim(),
        learningGoals: learningGoals.trim(),
        onboardingComplete: true,
        updatedAt: new Date().toISOString(),
      });

      await refreshUserData();
      toast.success("Profile setup complete! Welcome to Cubicle.");
      router.push("/dashboard/book");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full bg-white border border-[#dce6f8] p-7 sm:p-9 rounded-[28px] relative z-10 space-y-6"
    >
      {/* Header + Live Profile Completion Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo variant="blue" size={26} />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0040c1]">
            Step 2 · Learning Profile
          </span>
          <span className="font-mono text-[11px] font-bold text-[#060f26] tabular-nums">
            {readinessPercent}% ready
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#eaf0fb] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${readinessPercent}%` }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="h-full rounded-full bg-[#0040c1]"
          />
        </div>

        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#060f26] tracking-tight">
            Set up your learning profile
          </h1>
          <p className="text-xs text-[#556987] mt-1 leading-relaxed">
            Your tutor uses these details to prepare your first live speaking lesson.
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        aria-label="Onboarding profile setup form"
      >
        {/* Interactive Track Tiles */}
        <div>
          <span className="block text-xs font-semibold text-[#060f26] mb-2">
            Target Language
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {TRACKS.map((track) => {
              const selected = targetLanguage === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTargetLanguage(track.id)}
                  className={`relative rounded-xl p-3 text-left border transition-all cursor-pointer ${
                    selected
                      ? "bg-[#060f26] border-[#060f26] text-white"
                      : "bg-[#f8fbff] border-[#dce6f8] text-[#060f26] hover:border-[#0040c1]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        selected ? "text-[#7ab2ff]" : "text-[#0040c1]"
                      }`}
                    >
                      {track.code}
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#7ab2ff]" />}
                  </div>
                  <p className="font-heading text-sm font-bold mt-1">
                    {track.id}
                  </p>
                  <p
                    className={`font-mono text-[10px] mt-0.5 ${
                      selected ? "text-[#9cb6e2]" : "text-[#6d7f9c]"
                    }`}
                  >
                    {track.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive CEFR Stage Matrix */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#060f26]">
              Current CEFR Level
            </span>
            <span className="font-mono text-[11px] text-[#0040c1] font-semibold">
              {experienceLevel}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {CEFR_LEVELS.map((lvl) => {
              const active = experienceLevel === lvl.full;
              return (
                <button
                  key={lvl.code}
                  type="button"
                  aria-pressed={active}
                  aria-label={lvl.full}
                  onClick={() => setExperienceLevel(lvl.full)}
                  className={`relative py-2 rounded-xl font-mono text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "bg-[#f6f9ff] border border-[#dce6f8] text-[#556987] hover:border-[#0040c1] hover:text-[#060f26]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="onboarding-cefr-chip"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#0040c1]"
                    />
                  )}
                  <span className="relative z-10">{lvl.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Age */}
        <div>
          <label
            htmlFor="onboarding-age"
            className="block text-xs font-semibold text-[#060f26] mb-1.5"
          >
            Your Age
          </label>
          <input
            id="onboarding-age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] focus:bg-white font-mono text-xs text-[#060f26] placeholder:text-[#94a3b8] outline-none focus:border-[#0040c1] transition-colors"
            placeholder="e.g. 24"
            min="1"
            max="120"
            required
          />
        </div>

        {/* WhatsApp */}
        <div>
          <label
            htmlFor="onboarding-phone"
            className="block text-xs font-semibold text-[#060f26] mb-1.5"
          >
            WhatsApp / Mobile Number
          </label>
          <PhoneInput
            id="onboarding-phone"
            value={phoneNumber}
            onChange={setPhoneNumber}
            required
          />
        </div>

        {/* Goals */}
        <div>
          <label
            htmlFor="onboarding-goals"
            className="block text-xs font-semibold text-[#060f26] mb-1.5"
          >
            Learning Goals
          </label>
          <textarea
            id="onboarding-goals"
            value={learningGoals}
            onChange={(e) => setLearningGoals(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] focus:bg-white text-xs text-[#060f26] placeholder:text-[#94a3b8] outline-none focus:border-[#0040c1] min-h-[88px] resize-none transition-colors leading-relaxed"
            placeholder="e.g. Preparing for DELF B2 oral defense or mastering weekly boardroom conversations..."
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {loading ? "Saving profile..." : "Complete Setup & Book Session"}
          </span>
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>
    </motion.div>
  );
}
