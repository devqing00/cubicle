"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  Check,
  GraduationCap,
  Mic,
  Award,
  Clock,
} from "lucide-react";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";

interface TrackSpec {
  id: string;
  code: string;
  name: string;
  nativeTitle: string;
  cefrRange: string;
  examFocus: string;
  cadence: string;
  summary: string;
  modules: string[];
}

const TRACKS: TrackSpec[] = [
  {
    id: "french",
    code: "French",
    name: "French Immersion",
    nativeTitle: "Français Professionnel & DELF",
    cefrRange: "A1 → C1",
    examFocus: "DELF B2 · TEF Canada · DALF C1",
    cadence: "2–3 sessions / week",
    summary:
      "Built for Francophone career growth, TEF Canada Express Entry, and natural Parisian conversation without textbook stiffness.",
    modules: [
      "Nasal vowel & liaison pronunciation practice",
      "Subjunctive reflex during live dialogue",
      "DELF / TEF oral argumentation & counter-questions",
      "Executive briefing & negotiation phrasing",
    ],
  },
  {
    id: "spanish",
    code: "Spanish",
    name: "Spanish Fluency",
    nativeTitle: "Español Conversacional & DELE",
    cefrRange: "A1 → C1",
    examFocus: "DELE B1/B2 · SIELE",
    cadence: "2 sessions / week",
    summary:
      "Master natural Latin American & Peninsular rhythm, fluid past-tense storytelling, and high-speed native listening comprehension.",
    modules: [
      "Pretérito vs. Imperfecto natural storytelling",
      "Subjunctive triggers in persuasion & diplomacy",
      "Rapid-speech podcast breakdown",
      "DELE speaking task simulations",
    ],
  },
  {
    id: "german",
    code: "German",
    name: "German Precision",
    nativeTitle: "Deutsch für Beruf & Goethe",
    cefrRange: "A1 → B2",
    examFocus: "Goethe-Zertifikat B1/B2 · TestDaF",
    cadence: "2–3 sessions / week",
    summary:
      "Structured practice with German cases, word order, and technical workplace fluency for relocation to Germany, Austria, or Switzerland.",
    modules: [
      "Nominativ / Akkusativ / Dativ real-time drills",
      "TeKaMoLo & subordinate clause flow",
      "Engineering & tech interview simulations",
      "Goethe B1/B2 structured presentation practice",
    ],
  },
  {
    id: "english",
    code: "English",
    name: "Executive English",
    nativeTitle: "IELTS Mastery & Boardroom Poise",
    cefrRange: "B1 → C2",
    examFocus: "IELTS Band 8.0+ · OET · Global Leadership",
    cadence: "1–2 sessions / week",
    summary:
      "High-clarity spoken articulation, executive conciseness, and Band 8+ IELTS speaking preparation tailored to international professionals.",
    modules: [
      "Stress-timing & confident vocal pacing",
      "IELTS Part 2 & Part 3 high-band structuring",
      "Leadership Q&A and persuasive storytelling",
      "Clear, confident spontaneous speaking",
    ],
  },
];

function SubjectsPageInner() {
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const previewQuery = previewParam ? `?preview=${previewParam}` : "";
  const [selectedId, setSelectedId] = useState<string>(TRACKS[0].id);

  const activeTrack = TRACKS.find((t) => t.id === selectedId) || TRACKS[0];

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
          Curriculum Explorer
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
          Language Tracks &amp; Syllabi
        </h1>
      </div>

      {/* Track Selector Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TRACKS.map((track) => {
          const isSelected = track.id === activeTrack.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedId(track.id)}
              aria-pressed={isSelected}
              className={`rounded-2xl p-5 text-left border transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#060f26] border-[#193064] text-white"
                  : "bg-white border-[#dce6f8] hover:border-[#0040c1] text-[#060f26]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                    isSelected ? "text-[#7ab2ff]" : "text-[#0040c1]"
                  }`}
                >
                  {track.code}
                </span>
                <span
                  className={`font-mono text-[11px] font-bold ${
                    isSelected ? "text-white" : "text-[#556987]"
                  }`}
                >
                  {track.cefrRange}
                </span>
              </div>
              <h2 className="font-heading text-lg font-bold mt-3">{track.name}</h2>
              <p
                className={`text-xs mt-1 truncate ${
                  isSelected ? "text-[#9cb6e2]" : "text-[#6d7f9c]"
                }`}
              >
                {track.nativeTitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Interactive Midnight Spotlight Console */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTrack.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <CubicleSpatialSurface
            tone="midnight"
            className="rounded-[28px] bg-[#060f26] border border-[#193064] p-7 sm:p-9 text-white"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                    {activeTrack.code} · {activeTrack.cefrRange}
                  </p>
                  <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mt-1">
                    {activeTrack.name}
                  </h2>
                  <p className="font-mono text-xs text-[#9cb6e2] mt-1">
                    {activeTrack.nativeTitle}
                  </p>
                </div>

                <p className="text-sm text-[#c7daf7] leading-relaxed">
                  {activeTrack.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
                    <div className="flex items-center gap-2 text-[#7ab2ff] text-xs font-mono uppercase">
                      <Award className="w-3.5 h-3.5" />
                      <span>Exam &amp; Career Focus</span>
                    </div>
                    <p className="text-xs font-semibold text-white mt-1.5">
                      {activeTrack.examFocus}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
                    <div className="flex items-center gap-2 text-[#7ab2ff] text-xs font-mono uppercase">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Recommended Pace</span>
                    </div>
                    <p className="text-xs font-semibold text-white mt-1.5">
                      {activeTrack.cadence}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-white/6 border border-white/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
                    Core Modules
                  </span>
                  <GraduationCap className="w-4 h-4 text-[#7ab2ff]" />
                </div>

                <ul className="space-y-3">
                  {activeTrack.modules.map((mod) => (
                    <li
                      key={mod}
                      className="flex items-start gap-2.5 text-xs text-white/90"
                    >
                      <Check className="w-4 h-4 text-[#2970ff] shrink-0 mt-0.5" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    href={`/dashboard/book${previewQuery}`}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#2970ff] hover:bg-[#1d5ee6] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Book Track Session</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={`/dashboard/resources${previewQuery}`}
                    className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold inline-flex items-center justify-center transition-colors"
                  >
                    Study Resources
                  </Link>
                </div>
              </div>
            </div>
          </CubicleSpatialSurface>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function SubjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SubjectsPageInner />
    </Suspense>
  );
}
