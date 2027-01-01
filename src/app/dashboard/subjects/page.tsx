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
} from "@/components/ui/CubicleIcons";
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
    name: "French",
    nativeTitle: "DELF · TEF Canada",
    cefrRange: "A1 → C1",
    examFocus: "DELF B2 · TEF Canada · DALF C1",
    cadence: "2–3 lessons / week",
    summary:
      "Speaking-first French lessons for TEF Express Entry, work, and everyday conversation.",
    modules: [
      "Nasal vowels & liaison practice",
      "Subjunctive in natural speech",
      "DELF / TEF oral argument practice",
      "Work & negotiation phrasing",
    ],
  },
  {
    id: "spanish",
    code: "Spanish",
    name: "Spanish",
    nativeTitle: "DELE · Conversation",
    cefrRange: "A1 → C1",
    examFocus: "DELE B1/B2 · SIELE",
    cadence: "2 lessons / week",
    summary:
      "Practice natural rhythm, past tenses, and fast listening comprehension.",
    modules: [
      "Pretérito vs. Imperfecto storytelling",
      "Subjunctive triggers in conversation",
      "Listening practice with real audio",
      "DELE speaking task mocks",
    ],
  },
  {
    id: "german",
    code: "German",
    name: "German",
    nativeTitle: "Goethe · Work",
    cefrRange: "A1 → B2",
    examFocus: "Goethe-Zertifikat B1/B2 · TestDaF",
    cadence: "2–3 lessons / week",
    summary:
      "Clear practice with cases, word order, and workplace German for relocation or exams.",
    modules: [
      "Nominativ / Akkusativ / Dativ drills",
      "TeKaMoLo & clause word order",
      "Job interview practice",
      "Goethe B1/B2 speaking mocks",
    ],
  },
  {
    id: "english",
    code: "English",
    name: "Business English",
    nativeTitle: "Work & IELTS",
    cefrRange: "B1 → C2",
    examFocus: "IELTS Band 8.0+ · OET · Work",
    cadence: "1–2 lessons / week",
    summary:
      "Clear speaking, pacing, and IELTS preparation for everyday and workplace English.",
    modules: [
      "Pronunciation & steady pacing",
      "IELTS Part 2 & Part 3 practice",
      "Meetings, Q&A, and presentations",
      "Confident spontaneous speaking",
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
      <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
        Languages
      </h1>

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
                  ? "cubicle-surface-midnight"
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
            className="rounded-[28px] cubicle-surface-midnight p-7 sm:p-9"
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
                    className="flex-1 py-3 px-4 rounded-xl cubicle-btn-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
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
