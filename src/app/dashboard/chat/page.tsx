"use client";

import React, { Suspense, useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSearchParams } from "next/navigation";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  doc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "motion/react";
import {
  Send,
  Search,
  Archive,
  ArchiveRestore,
  Trash2,
  MessageSquare,
  ExternalLink,
  ChevronLeft,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { sendAppNotification } from "@/lib/notifications";
import {
  createDemoChatThreads,
  createDemoChatMessagesMap,
  DemoChatThread,
  DemoChatMessage,
} from "@/lib/dashboard-analytics";

function formatShortTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function ChatPageInner() {
  const { user, userData } = useAuth();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");
  const isPreview = !user && (previewParam === "student" || previewParam === "tutor");
  const isTutor = userData ? userData.role === "tutor" : previewParam === "tutor";

  const [threads, setThreads] = useState<DemoChatThread[]>(() =>
    isPreview ? createDemoChatThreads() : []
  );
  const [previewMessagesMap, setPreviewMessagesMap] = useState<
    Record<string, DemoChatMessage[]>
  >(() => (isPreview ? createDemoChatMessagesMap() : {}));
  const [liveMessages, setLiveMessages] = useState<DemoChatMessage[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => {
    if (!isPreview) return null;
    return isTutor ? "chat_stu-amara" : "chat_stu-amara";
  });
  const [tab, setTab] = useState<"active" | "archived">("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [mobileShowMessages, setMobileShowMessages] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeMessages = useMemo(() => {
    if (isPreview) {
      return activeThreadId ? previewMessagesMap[activeThreadId] || [] : [];
    }
    return liveMessages;
  }, [isPreview, activeThreadId, previewMessagesMap, liveMessages]);

  // Real Firestore Threads Listener
  useEffect(() => {
    if (isPreview || !user || !userData || !db) return;

    if (isTutor) {
      const q = query(collection(db, "chats"));
      const unsub = onSnapshot(q, (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as DemoChatThread[];
        list.sort(
          (a, b) =>
            new Date(b.lastMessageTime || 0).getTime() -
            new Date(a.lastMessageTime || 0).getTime()
        );
        setThreads(list);
        setActiveThreadId((prev) => prev || list.find((t) => !t.archived)?.id || list[0]?.id || null);
      });
      return () => unsub();
    }

    // Student single thread
    const threadId = `chat_${user.uid}`;
    const threadRef = doc(db, "chats", threadId);
    setDoc(
      threadRef,
      {
        studentId: user.uid,
        studentName: userData.displayName || userData.fullName || user.email || "Student",
        studentEmail: user.email || "",
        tutorId: "tutor_cubicle",
        tutorName: "Cubicle Instructor",
      },
      { merge: true }
    ).catch((err) => console.error("Failed initializing student chat:", err));

    const unsub = onSnapshot(threadRef, (snap) => {
      if (snap.exists()) {
        const t = { id: snap.id, ...snap.data() } as DemoChatThread;
        setThreads([t]);
        setActiveThreadId(t.id);
      }
    });
    return () => unsub();
  }, [user, userData, isTutor, isPreview]);

  // Real Firestore Messages Listener
  useEffect(() => {
    if (isPreview || !activeThreadId || !db) return;

    const q = query(
      collection(db, "chats", activeThreadId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as DemoChatMessage[];
      setLiveMessages(msgs);
    });
    return () => unsub();
  }, [activeThreadId, isPreview]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, activeThreadId]);

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      const matchesTab = tab === "archived" ? Boolean(t.archived) : !t.archived;
      if (!matchesTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (t.studentName || "").toLowerCase().includes(q) ||
        (t.studentEmail || "").toLowerCase().includes(q) ||
        (t.lastMessage || "").toLowerCase().includes(q)
      );
    });
  }, [threads, tab, searchQuery]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || null,
    [threads, activeThreadId]
  );

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeThreadId) return;

    const nowIso = new Date().toISOString();

    if (isPreview) {
      const newMsg: DemoChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: isTutor ? "preview-tutor-claire" : "stu-amara",
        senderName: isTutor ? "Claire Dubois" : "Amara Okafor",
        senderRole: isTutor ? "tutor" : "student",
        text,
        createdAt: nowIso,
      };
      setPreviewMessagesMap((prev) => ({
        ...prev,
        [activeThreadId]: [...(prev[activeThreadId] || []), newMsg],
      }));
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? { ...t, lastMessage: text, lastMessageTime: nowIso }
            : t
        )
      );
      setDraft("");
      return;
    }

    if (!user || !userData) return;
    setSending(true);
    try {
      const senderName =
        userData.displayName || userData.fullName || user.email || "User";
      await addDoc(collection(db, "chats", activeThreadId, "messages"), {
        senderId: user.uid,
        senderName,
        senderRole: isTutor ? "tutor" : "student",
        text,
        createdAt: nowIso,
      });

      await updateDoc(doc(db, "chats", activeThreadId), {
        lastMessage: text,
        lastMessageTime: nowIso,
      });

      const recipientId = isTutor
        ? activeThread?.studentId || ""
        : "tutor_cubicle";
      if (recipientId) {
        await sendAppNotification({
          userId: recipientId,
          title: `New message from ${senderName}`,
          message: text.slice(0, 90),
          type: "chat",
          link: "/dashboard/chat",
        });
      }
      setDraft("");
    } catch {
      toast.error("Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleToggleArchive = async (thread: DemoChatThread) => {
    const nextArchived = !thread.archived;
    if (isPreview) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === thread.id ? { ...t, archived: nextArchived } : t
        )
      );
      toast.success(nextArchived ? "Conversation archived" : "Restored to inbox");
      return;
    }

    try {
      const res = await fetch("/api/tutor/chat/archive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: thread.id, archived: nextArchived }),
      });
      if (!res.ok) throw new Error();
      toast.success(nextArchived ? "Thread archived" : "Thread restored");
    } catch {
      toast.error("Failed to update archive state.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    const id = deleteTargetId;
    setDeleteTargetId(null);

    if (isPreview) {
      setThreads((prev) => prev.filter((t) => t.id !== id));
      if (activeThreadId === id) setActiveThreadId(null);
      toast.success("Conversation deleted");
      return;
    }

    try {
      const res = await fetch("/api/tutor/chat/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: id }),
      });
      if (!res.ok) throw new Error();
      if (activeThreadId === id) setActiveThreadId(null);
      toast.success("Conversation deleted");
    } catch {
      toast.error("Failed to delete conversation.");
    }
  };

  const tutorWhatsAppNumber = (
    process.env.NEXT_PUBLIC_TUTOR_WHATSAPP || "2348000000000"
  ).replace(/[^0-9]/g, "");

  return (
    <div className="max-w-6xl mx-auto w-full space-y-5 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0040c1] mb-1">
            Messages
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#060f26]">
            {isTutor ? "Student Messages" : "Tutor Messaging"}
          </h1>
        </div>

        {!isTutor && (
          <a
            href={`https://wa.me/${tutorWhatsAppNumber}?text=${encodeURIComponent(
              "Hi, I have a quick question about my Cubicle sessions."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#dce6f8] hover:border-[#0040c1] text-xs font-semibold text-[#060f26] transition-colors self-start sm:self-auto"
          >
            <span>WhatsApp Handoff</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#0040c1]" />
          </a>
        )}
      </div>

      {/* Main Split Messaging Studio */}
      <div className="bg-white border border-[#dce6f8] rounded-[26px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px] max-h-[74vh]">
        {/* Left Midnight-Cobalt Thread Rail (Shown for Tutor, or compact contact card for Student) */}
        {isTutor && (
          <aside
            className={`lg:col-span-4 bg-[#060f26] text-white flex flex-col border-r border-[#172b59] ${
              mobileShowMessages ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="p-4 space-y-3 border-b border-white/10">
              <div className="relative">
                <Search className="w-4 h-4 text-[#7a96c6] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student threads..."
                  aria-label="Search student threads"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-xs text-white placeholder:text-[#7a96c6] focus:outline-none focus:border-[#2970ff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/6">
                {(["active", "archived"] as const).map((t) => {
                  const selected = tab === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      className={`relative py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                        selected ? "text-white" : "text-[#8ba7d6] hover:text-white"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="chat-rail-tab"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#2970ff]"
                        />
                      )}
                      <span className="relative z-10">{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/8">
              {filteredThreads.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#7a96c6]">
                  No {tab} conversations.
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const selected = thread.id === activeThreadId;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => {
                        setActiveThreadId(thread.id);
                        setMobileShowMessages(true);
                      }}
                      className={`w-full text-left p-4 transition-colors cursor-pointer relative ${
                        selected
                          ? "bg-[#112452]"
                          : "hover:bg-white/5"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="chat-active-thread-bar"
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#2970ff]"
                        />
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-sm font-bold text-white truncate">
                          {thread.studentName}
                        </span>
                        <span className="font-mono text-[10px] text-[#7a96c6] shrink-0 tabular-nums">
                          {formatShortTime(thread.lastMessageTime)}
                        </span>
                      </div>
                      <p className="text-xs text-[#9eb6de] truncate mt-1">
                        {thread.lastMessage || "No messages yet"}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* Right Conversation Canvas */}
        <section
          className={`${
            isTutor ? "lg:col-span-8" : "lg:col-span-12"
          } flex flex-col bg-[#f8fbff] ${
            isTutor && !mobileShowMessages ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Thread Header */}
          <div className="px-5 py-4 bg-white border-b border-[#e3ecfb] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {isTutor && (
                <button
                  type="button"
                  onClick={() => setMobileShowMessages(false)}
                  aria-label="Back to thread list"
                  className="lg:hidden p-2 rounded-lg border border-[#dce6f8] text-[#060f26] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <div className="w-10 h-10 rounded-xl bg-[#060f26] text-white font-heading text-sm font-bold flex items-center justify-center shrink-0">
                {(isTutor
                  ? activeThread?.studentName || "S"
                  : activeThread?.tutorName || "C"
                )
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-base font-bold text-[#060f26] truncate">
                  {isTutor
                    ? activeThread?.studentName || "Select a student"
                    : activeThread?.tutorName || "Claire Dubois · Cubicle Tutor"}
                </h2>
                <p className="font-mono text-[11px] text-[#6d7f9c] truncate">
                  {isTutor
                    ? activeThread?.studentEmail || "Private 1-on-1 thread"
                    : "Typical reply under 2 hours · Direct studio inbox"}
                </p>
              </div>
            </div>

            {isTutor && activeThread && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleArchive(activeThread)}
                  aria-label={
                    activeThread.archived
                      ? `Restore ${activeThread.studentName}`
                      : `Archive ${activeThread.studentName}`
                  }
                  className="p-2 rounded-xl border border-[#dce6f8] hover:border-[#0040c1] text-[#556987] hover:text-[#0040c1] transition-colors cursor-pointer"
                >
                  {activeThread.archived ? (
                    <ArchiveRestore className="w-4 h-4" />
                  ) : (
                    <Archive className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(activeThread.id)}
                  aria-label={`Delete conversation with ${activeThread.studentName}`}
                  className="p-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {!activeThreadId ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <MessageSquare className="w-8 h-8 text-[#0040c1] mb-3" />
                <p className="font-heading text-base font-bold text-[#060f26]">
                  Choose a conversation
                </p>
                <p className="text-xs text-[#6d7f9c] mt-1">
                  Select a student thread from the left rail to read and reply.
                </p>
              </div>
            ) : activeMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <MessageSquare className="w-8 h-8 text-[#0040c1] mb-3" />
                <p className="font-heading text-base font-bold text-[#060f26]">
                  Start the conversation
                </p>
                <p className="text-xs text-[#6d7f9c] mt-1">
                  Share pre-lesson notes, speaking prompts, or schedule adjustments here.
                </p>
              </div>
            ) : (
              activeMessages.map((msg) => {
                const isMine = isTutor
                  ? msg.senderRole === "tutor"
                  : msg.senderRole === "student";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isMine
                          ? "bg-[#0040c1] text-white rounded-br-sm"
                          : "bg-white border border-[#dce6f8] text-[#060f26] rounded-bl-sm"
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7c8fa8] mt-1 px-1 tabular-nums">
                      <Clock className="w-2.5 h-2.5" />
                      {msg.senderName} · {formatShortTime(msg.createdAt)}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="p-4 bg-white border-t border-[#e3ecfb] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!activeThreadId || sending}
              placeholder="Write a message to your studio channel..."
              aria-label="Message input"
              className="flex-1 px-4 py-3 rounded-xl bg-[#f6f9ff] border border-[#dce6f8] text-sm text-[#060f26] placeholder:text-[#7c8fa8] focus:outline-none focus:border-[#0040c1] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!draft.trim() || !activeThreadId || sending}
              aria-label="Send message"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>

      <ConfirmationModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete conversation?"
        description="This permanently removes the thread and its message history."
        confirmText="Delete Thread"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#0040c1] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
