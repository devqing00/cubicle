"use client";

import React, { Suspense, useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSearchParams } from "next/navigation";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  FileText,
  FolderOpen,
  Video,
  Sparkles,
  Search,
  Plus,
  Trash2,
  ExternalLink,
  X,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { CubicleSpatialSurface } from "@/components/ui/CubicleSpatialSurface";
import {
  createDemoResources,
  DemoLearningResource,
} from "@/lib/dashboard-analytics";

const LANGUAGES = ["All", "French", "Spanish", "German", "English"];
const FORMATS = [
  { id: "all", label: "All Formats" },
  { id: "pdf", label: "PDF Blueprint" },
  { id: "guide", label: "Grammar Guide" },
  { id: "vocab", label: "Vocab Deck" },
  { id: "drive", label: "Drive Folder" },
  { id: "video", label: "Video Clinic" },
] as const;

function formatIcon(type: DemoLearningResource["type"]) {
  switch (type) {
    case "pdf":
      return FileText;
    case "guide":
      return BookOpen;
    case "vocab":
      return Sparkles;
    case "drive":
      return FolderOpen;
    case "video":
      return Video;
    default:
      return Layers;
  }
}

function ResourcesPageInner() {
  const { user, userData } = useAuth();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && (previewParam === "student" || previewParam === "tutor");
  const isTutor = userData ? userData.role === "tutor" : previewParam === "tutor";

  const [resources, setResources] = useState<DemoLearningResource[]>(() =>
    isPreview ? createDemoResources() : []
  );
  const [loading, setLoading] = useState(!isPreview);
  const [searchQuery, setSearchQuery] = useState("");
  const [languageFilter, setLanguageFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Publish modal
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("French");
  const [level, setLevel] = useState("Intermediate (B1)");
  const [type, setType] = useState<DemoLearningResource["type"]>("pdf");
  const [url, setUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (isPreview || !db) return;
    const q = query(collection(db, "resources"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as DemoLearningResource[];
        setResources(list);
        setLoading(false);
      },
      (err) => {
        console.error("Failed loading resources:", err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [isPreview]);

  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      if (languageFilter !== "All" && res.language !== languageFilter) return false;
      if (typeFilter !== "all" && res.type !== typeFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        res.title.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        res.level.toLowerCase().includes(q)
      );
    });
  }, [resources, languageFilter, typeFilter, searchQuery]);

  // Format composition bar
  const formatBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      pdf: 0,
      guide: 0,
      vocab: 0,
      drive: 0,
      video: 0,
    };
    for (const r of resources) {
      counts[r.type] = (counts[r.type] || 0) + 1;
    }
    const total = resources.length || 1;
    return [
      { key: "pdf", label: "PDFs", count: counts.pdf, pct: Math.round((counts.pdf / total) * 100), color: "#2970ff" },
      { key: "guide", label: "Guides", count: counts.guide, pct: Math.round((counts.guide / total) * 100), color: "#5c9aff" },
      { key: "vocab", label: "Vocab", count: counts.vocab, pct: Math.round((counts.vocab / total) * 100), color: "#8ab9ff" },
      { key: "drive", label: "Drive", count: counts.drive, pct: Math.round((counts.drive / total) * 100), color: "#b6d2ff" },
      { key: "video", label: "Video", count: counts.video, pct: Math.round((counts.video / total) * 100), color: "#dce9ff" },
    ];
  }, [resources]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      language,
      level,
      type,
      url: url.trim(),
      createdAt: new Date().toISOString(),
      uploadedBy: userData?.displayName || "Claire Dubois",
    };

    if (isPreview) {
      setResources((prev) => [{ id: `res-${Date.now()}`, ...payload }, ...prev]);
      setShowModal(false);
      setTitle("");
      setDescription("");
      setUrl("");
      toast.success("Resource published");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "resources"), payload);
      toast.success("Resource added!");
      setShowModal(false);
      setTitle("");
      setDescription("");
      setUrl("");
    } catch {
      toast.error("Failed to publish resource.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const id = deleteId;
    setDeleteId(null);

    if (isPreview) {
      setResources((prev) => prev.filter((r) => r.id !== id));
      toast.success("Resource removed");
      return;
    }

    try {
      await deleteDoc(doc(db, "resources", id));
      toast.success("Resource deleted.");
    } catch {
      toast.error("Failed to delete resource.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1.5">
            Study Materials
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#060f26]">
            Learning Resources
          </h1>
        </div>

        {isTutor && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Resource</span>
          </button>
        )}
      </div>

      {/* Vault Telemetry Ribbon */}
      <CubicleSpatialSurface
        tone="midnight"
        className="rounded-2xl bg-[#060f26] border border-[#193064] p-5 sm:p-6 text-white"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7ab2ff]">
              Library Breakdown
            </p>
            <p className="font-heading text-lg font-bold text-white mt-0.5 tabular-nums">
              {resources.length} Study Guides &amp; Files
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            {formatBreakdown.map((item) => (
              <span key={item.key} className="inline-flex items-center gap-1.5 text-[#c7daf7]">
                <span
                  className="w-2 h-2 rounded-xs"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
                <span className="text-white font-bold tabular-nums">{item.count}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Stacked proportional bar */}
        <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden flex gap-0.5">
          {formatBreakdown
            .filter((b) => b.count > 0)
            .map((b) => (
              <div
                key={b.key}
                style={{ width: `${Math.max(6, b.pct)}%`, backgroundColor: b.color }}
                className="h-full transition-all duration-300"
              />
            ))}
        </div>
      </CubicleSpatialSurface>

      {/* Search & Filter Controls */}
      <div className="bg-white border border-[#dce6f8] rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search grammar guides, DELF decks, or CEFR levels..."
            aria-label="Search learning resources"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#f6f9ff] border border-[#dce6f8] text-xs text-[#060f26] placeholder:text-[#7c8fa8] focus:outline-none focus:border-[#0040c1]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f6f9ff] border border-[#dce6f8]">
            {LANGUAGES.map((lang) => {
              const active = languageFilter === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguageFilter(lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#060f26] text-white"
                      : "text-[#556987] hover:text-[#060f26]"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by format"
            className="px-3.5 py-2.5 rounded-xl bg-[#f6f9ff] border border-[#dce6f8] text-xs font-semibold text-[#060f26] focus:outline-none focus:border-[#0040c1] cursor-pointer"
          >
            {FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resource Deck */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-52 rounded-2xl bg-white border border-[#e3ecfb] animate-pulse"
            />
          ))}
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="bg-white border border-[#dce6f8] rounded-[24px] p-12 text-center">
          <BookOpen className="w-8 h-8 text-[#0040c1] mx-auto mb-3" />
          <h3 className="font-heading text-lg font-bold text-[#060f26]">
            No matching study assets
          </h3>
          <p className="text-xs text-[#6d7f9c] mt-1">
            Try clearing your search or switching the language track filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((item) => {
            const Icon = formatIcon(item.type);
            return (
              <article
                key={item.id}
                className="bg-white border border-[#dce6f8] hover:border-[#0040c1] rounded-[22px] p-6 flex flex-col justify-between gap-5 transition-colors group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#eef4ff] text-[#0040c1] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-right font-mono text-[10px] uppercase tracking-[0.14em] text-[#6d7f9c]">
                      <p className="text-[#0040c1] font-semibold">{item.language}</p>
                      <p className="mt-0.5">{item.level}</p>
                    </div>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-[#060f26] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#556987] leading-relaxed mt-2">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#ebf1fb] flex items-center justify-between gap-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0040c1] hover:underline"
                  >
                    <span>Open Asset</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {isTutor && (
                    <button
                      type="button"
                      onClick={() => setDeleteId(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="p-2 rounded-lg text-[#7c8fa8] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tutor Publish Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060f26]/55 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg bg-white border border-[#dce6f8] rounded-[24px] p-6 space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                    Add Resource
                  </p>
                  <h3 className="font-heading text-xl font-bold text-[#060f26] mt-0.5">
                    Add Study Resource
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Close publish modal"
                  className="p-2 rounded-xl hover:bg-[#f1f6ff] text-[#6d7f9c] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handlePublish} className="space-y-4">
                <div>
                  <label
                    htmlFor="res-title"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    Asset Title
                  </label>
                  <input
                    id="res-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. DELF B2 Oral Connectors Pack"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-desc"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    Summary
                  </label>
                  <textarea
                    id="res-desc"
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What will students master from this resource?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="res-lang"
                      className="block text-xs font-semibold text-[#060f26] mb-1.5"
                    >
                      Language
                    </label>
                    <select
                      id="res-lang"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                    >
                      {LANGUAGES.filter((l) => l !== "All").map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="res-level"
                      className="block text-xs font-semibold text-[#060f26] mb-1.5"
                    >
                      CEFR Level
                    </label>
                    <select
                      id="res-level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                    >
                      <option>Beginner (A1)</option>
                      <option>Elementary (A2)</option>
                      <option>Intermediate (B1)</option>
                      <option>Upper Int (B2)</option>
                      <option>Advanced (C1)</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="res-type"
                      className="block text-xs font-semibold text-[#060f26] mb-1.5"
                    >
                      Format
                    </label>
                    <select
                      id="res-type"
                      value={type}
                      onChange={(e) =>
                        setType(e.target.value as DemoLearningResource["type"])
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs text-[#060f26]"
                    >
                      <option value="pdf">PDF Blueprint</option>
                      <option value="guide">Grammar Guide</option>
                      <option value="vocab">Vocab Deck</option>
                      <option value="drive">Drive Folder</option>
                      <option value="video">Video Clinic</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-url"
                    className="block text-xs font-semibold text-[#060f26] mb-1.5"
                  >
                    Resource URL
                  </label>
                  <input
                    id="res-url"
                    type="url"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6f8] bg-[#f8fbff] text-xs font-mono text-[#060f26] focus:outline-none focus:border-[#0040c1]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#dce6f8] text-xs font-semibold text-[#556987] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? "Publishing..." : "Publish Resource"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={Boolean(deleteId)}
        title="Remove study resource?"
        description="Students will no longer see this file in their learning resources."
        confirmText="Delete Resource"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ResourcesPageInner />
    </Suspense>
  );
}
