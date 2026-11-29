import type { UserData } from "./AuthContext";

export type BookingStatus =
  | "pending_wa"
  | "pending_payment"
  | "confirmed"
  | "paid"
  | "completed"
  | "cancelled";

export interface DashboardBooking {
  id: string;
  studentId: string;
  studentName?: string;
  reference: string;
  tier: string;
  scheduledDate?: string;
  scheduledTime?: string;
  formattedSchedule?: string;
  calcomBookingId?: number;
  status: BookingStatus;
  createdAt: string;
  meetLink?: string;
  meetingCode?: string;
  hasFeedback?: boolean;
  topic?: string;
}

export type TimeRange = "7d" | "30d";

export interface SpeakingDataPoint {
  key: string;
  label: string;
  fullDate: string;
  hours: number;
  sessions: number;
  targetHours: number;
}

export interface StudentMetrics {
  totalHours: number;
  upcomingCount: number;
  completedCount: number;
  pendingPaymentCount: number;
  consistencyScore: number;
  activeTrackLabel: string;
  cefrLevel: string;
}

export interface FluencyAxis {
  id: string;
  label: string;
  shortLabel: string;
  score: number; // 0-100
  delta: string;
  drillTitle: string;
  drillPrompt: string;
}

export interface FluencyProfile {
  currentCefr: string;
  nextCefr: string;
  cefrSteps: string[];
  currentStepIndex: number;
  overallIndex: number;
  axes: FluencyAxis[];
}

export interface TutorRevenuePoint {
  key: string;
  label: string;
  fullDate: string;
  earnings: number;
  hours: number;
  sessions: number;
}

export interface TierMixItem {
  id: "intensive" | "standard" | "trial";
  label: string;
  durationLabel: string;
  sessions: number;
  revenue: number;
  sharePercent: number;
  color: string;
}

export interface TutorMetrics {
  totalEarnings: number;
  hoursTaught: number;
  activeStudents: number;
  completionRate: number;
  avgSessionValue: number;
  pendingQueueValue: number;
  pendingCount: number;
  completedCount: number;
  tierMix: TierMixItem[];
}

const CEFR_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function getBookingDurationHours(tier: string): number {
  const normalized = tier.toLowerCase();
  if (normalized === "trial" || normalized === "discovery") return 0.5;
  if (normalized === "intensive" || normalized === "executive") return 1.5;
  return 1.0;
}

export function getBookingPriceNgn(tier: string): number {
  const normalized = tier.toLowerCase();
  if (normalized === "intensive" || normalized === "executive") return 25000;
  if (normalized === "standard" || normalized === "focused") return 15000;
  if (normalized === "trial" || normalized === "discovery") return 5000;
  return 15000;
}

export function formatNairaCompact(amount: number): string {
  if (amount >= 1_000_000) {
    return `₦${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `₦${Math.round(amount / 1_000)}k`;
  }
  return `₦${amount}`;
}

export function formatNairaFull(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function formatTierLabel(tier: string): string {
  const normalized = tier.toLowerCase();
  if (normalized === "intensive") return "Intensive 90m";
  if (normalized === "standard") return "Standard 60m";
  if (normalized === "trial") return "Discovery 30m";
  return `${tier.charAt(0).toUpperCase()}${tier.slice(1)} Session`;
}

function isSameUtcDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Generates student speaking cadence points for either a 7-day daily breakdown
 * or a 30-day rolling 5-day window breakdown.
 */
export function buildStudentSpeakingSeries(
  bookings: DashboardBooking[],
  range: TimeRange,
  now: Date = new Date()
): SpeakingDataPoint[] {
  const qualifying = bookings.filter(
    (b) => b.status === "completed" || b.status === "paid" || b.status === "confirmed"
  );

  const anchor = startOfDay(now);

  if (range === "7d") {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const points: SpeakingDataPoint[] = [];

    for (let i = 6; i >= 0; i--) {
      const target = new Date(anchor);
      target.setDate(anchor.getDate() - i);

      const matches = qualifying.filter((b) => {
        const d = new Date(b.createdAt);
        return !Number.isNaN(d.getTime()) && isSameUtcDay(d, target);
      });

      const hours = Number(
        matches.reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0).toFixed(1)
      );

      points.push({
        key: target.toISOString().slice(0, 10),
        label: days[target.getDay()],
        fullDate: target.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        hours,
        sessions: matches.length,
        targetHours: 1.5,
      });
    }
    return points;
  }

  // 30D view: 6 architectural 5-day buckets
  const points: SpeakingDataPoint[] = [];
  for (let bucket = 5; bucket >= 0; bucket--) {
    const end = new Date(anchor);
    end.setDate(anchor.getDate() - bucket * 5);
    const start = new Date(end);
    start.setDate(end.getDate() - 4);

    const startTime = start.getTime();
    const endTime = end.getTime() + 86_399_999;

    const matches = qualifying.filter((b) => {
      const t = new Date(b.createdAt).getTime();
      return !Number.isNaN(t) && t >= startTime && t <= endTime;
    });

    const hours = Number(
      matches.reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0).toFixed(1)
    );

    const startLabel = start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const endLabel = end.toLocaleDateString("en-US", {
      day: "numeric",
    });

    points.push({
      key: `bucket-${bucket}`,
      label: `${start.getDate()}–${end.getDate()} ${end.toLocaleDateString("en-US", { month: "short" })}`,
      fullDate: `${startLabel} – ${endLabel}`,
      hours,
      sessions: matches.length,
      targetHours: 3.5,
    });
  }

  return points;
}

export function computeStudentMetrics(
  bookings: DashboardBooking[],
  userData?: Partial<UserData>
): StudentMetrics {
  const active = bookings.filter(
    (b) => b.status !== "completed" && b.status !== "cancelled"
  );
  const completed = bookings.filter((b) => b.status === "completed");
  const pendingPayment = bookings.filter((b) => b.status === "pending_payment");
  const qualifying = bookings.filter(
    (b) => b.status === "completed" || b.status === "paid" || b.status === "confirmed"
  );

  const totalHours = Number(
    qualifying.reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0).toFixed(1)
  );

  const nonCancelledCount = bookings.filter((b) => b.status !== "cancelled").length;
  const consistencyScore =
    bookings.length === 0
      ? 0
      : Math.min(100, Math.round((nonCancelledCount / bookings.length) * 100));

  const rawLevel = (userData?.level || userData?.experienceLevel || "B1").toUpperCase();
  const matchedCefr =
    CEFR_ORDER.find((lvl) => rawLevel.includes(lvl)) || "B1";

  const targetLang = userData?.targetLanguage || "French";

  return {
    totalHours,
    upcomingCount: active.length,
    completedCount: completed.length,
    pendingPaymentCount: pendingPayment.length,
    consistencyScore,
    activeTrackLabel: `${targetLang} · ${matchedCefr}`,
    cefrLevel: matchedCefr,
  };
}

/**
 * Derives the 5-axis interactive Fluency Spectrum directly from the student's
 * CEFR stage, completed hours, and tier mix.
 */
export function computeStudentFluencyProfile(
  bookings: DashboardBooking[],
  declaredLevel?: string
): FluencyProfile {
  const normalized = (declaredLevel || "B1").toUpperCase();
  const currentStepIndex = Math.max(
    0,
    CEFR_ORDER.findIndex((c) => normalized.includes(c))
  );
  const resolvedIndex = currentStepIndex === -1 ? 2 : currentStepIndex;
  const currentCefr = CEFR_ORDER[resolvedIndex];
  const nextCefr = CEFR_ORDER[Math.min(CEFR_ORDER.length - 1, resolvedIndex + 1)];

  const completed = bookings.filter(
    (b) => b.status === "completed" || b.status === "paid" || b.status === "confirmed"
  );
  const intensiveCount = completed.filter(
    (b) => b.tier.toLowerCase() === "intensive"
  ).length;
  const totalHours = completed.reduce(
    (sum, b) => sum + getBookingDurationHours(b.tier),
    0
  );

  const base = 46 + resolvedIndex * 8;
  const hourLift = Math.min(18, Math.round(totalHours * 1.8));
  const intensiveLift = Math.min(12, intensiveCount * 3);

  const clamp = (n: number) => Math.max(28, Math.min(97, n));

  const axes: FluencyAxis[] = [
    {
      id: "cadence",
      label: "Speaking Cadence",
      shortLabel: "Cadence",
      score: clamp(base + hourLift + 6),
      delta: totalHours > 0 ? `+${Math.min(14, Math.max(2, Math.round(totalHours)))}%` : "Baseline",
      drillTitle: "90-Second Uninterrupted Monologue",
      drillPrompt:
        "Narrate a workplace decision in your target language without pausing longer than 2 seconds.",
    },
    {
      id: "pronunciation",
      label: "Pronunciation Precision",
      shortLabel: "Pronunciation",
      score: clamp(base + Math.round(hourLift * 0.75) - 1 + Math.min(5, completed.length)),
      delta: completed.length > 0 ? "+6%" : "Baseline",
      drillTitle: "Nasal Vowel & Liaison Shadowing",
      drillPrompt:
        "Shadow 4 news anchor sentences at 0.9x speed, then match live cadence with your coach.",
    },
    {
      id: "grammar",
      label: "Grammar Reflex",
      shortLabel: "Grammar",
      score: clamp(base + Math.round(hourLift * 0.45) + Math.round(intensiveLift * 0.6) - 6),
      delta: intensiveCount > 0 ? "+9%" : "+4%",
      drillTitle: "Subjunctive Pivot Rapid-Fire",
      drillPrompt:
        "Convert 8 indicative statements into polite executive requests under live coach timing.",
    },
    {
      id: "listening",
      label: "Live Comprehension",
      shortLabel: "Listening",
      score: clamp(base + hourLift + 2),
      delta: "+7%",
      drillTitle: "Natural Dialogue Recap",
      drillPrompt:
        "Summarize a 2-minute native clip into 3 spoken bullet takeaways during your opening warm-up.",
    },
    {
      id: "poise",
      label: "Exam & Boardroom Poise",
      shortLabel: "Poise",
      score: clamp(base + Math.round(intensiveLift * 0.5) + Math.round(hourLift * 0.35) - 11),
      delta: intensiveCount > 0 ? "+11%" : "+5%",
      drillTitle: "DELF / Executive Counter-Question",
      drillPrompt:
        "Defend a contrarian viewpoint for 3 minutes while handling two live follow-up interruptions.",
    },
  ];

  const overallIndex = Math.round(
    axes.reduce((sum, a) => sum + a.score, 0) / axes.length
  );

  return {
    currentCefr,
    nextCefr,
    cefrSteps: CEFR_ORDER,
    currentStepIndex: resolvedIndex,
    overallIndex,
    axes,
  };
}

/**
 * Builds Tutor revenue & teaching hours time-series for 7D or 30D views.
 */
export function buildTutorRevenueSeries(
  bookings: DashboardBooking[],
  range: TimeRange,
  now: Date = new Date()
): TutorRevenuePoint[] {
  const recognized = bookings.filter(
    (b) => b.status === "completed" || b.status === "paid"
  );
  const anchor = startOfDay(now);

  if (range === "7d") {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const points: TutorRevenuePoint[] = [];

    for (let i = 6; i >= 0; i--) {
      const target = new Date(anchor);
      target.setDate(anchor.getDate() - i);

      const matches = recognized.filter((b) => {
        const d = new Date(b.createdAt);
        return !Number.isNaN(d.getTime()) && isSameUtcDay(d, target);
      });

      const earnings = matches.reduce(
        (sum, b) => sum + getBookingPriceNgn(b.tier),
        0
      );
      const hours = Number(
        matches.reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0).toFixed(1)
      );

      points.push({
        key: target.toISOString().slice(0, 10),
        label: days[target.getDay()],
        fullDate: target.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        earnings,
        hours,
        sessions: matches.length,
      });
    }
    return points;
  }

  // 30D: 6 rolling 5-day windows
  const points: TutorRevenuePoint[] = [];
  for (let bucket = 5; bucket >= 0; bucket--) {
    const end = new Date(anchor);
    end.setDate(anchor.getDate() - bucket * 5);
    const start = new Date(end);
    start.setDate(end.getDate() - 4);

    const startTime = start.getTime();
    const endTime = end.getTime() + 86_399_999;

    const matches = recognized.filter((b) => {
      const t = new Date(b.createdAt).getTime();
      return !Number.isNaN(t) && t >= startTime && t <= endTime;
    });

    const earnings = matches.reduce(
      (sum, b) => sum + getBookingPriceNgn(b.tier),
      0
    );
    const hours = Number(
      matches.reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0).toFixed(1)
    );

    points.push({
      key: `tutor-bucket-${bucket}`,
      label: `${start.getDate()}–${end.getDate()} ${end.toLocaleDateString("en-US", { month: "short" })}`,
      fullDate: `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
      earnings,
      hours,
      sessions: matches.length,
    });
  }
  return points;
}

export function computeTutorMetrics(bookings: DashboardBooking[]): TutorMetrics {
  const completed = bookings.filter((b) => b.status === "completed");
  const recognized = bookings.filter(
    (b) => b.status === "completed" || b.status === "paid"
  );
  const pending = bookings.filter((b) => b.status === "pending_payment");
  const nonCancelled = bookings.filter((b) => b.status !== "cancelled");

  const totalEarnings = recognized.reduce(
    (sum, b) => sum + getBookingPriceNgn(b.tier),
    0
  );

  const hoursTaught = Number(
    completed
      .reduce((sum, b) => sum + getBookingDurationHours(b.tier), 0)
      .toFixed(1)
  );

  const activeStudents = new Set(nonCancelled.map((b) => b.studentId)).size;

  const terminalCount = bookings.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  ).length;
  const completionRate =
    terminalCount === 0
      ? 100
      : Math.round((completed.length / terminalCount) * 100);

  const avgSessionValue =
    recognized.length === 0 ? 0 : Math.round(totalEarnings / recognized.length);

  const pendingQueueValue = pending.reduce(
    (sum, b) => sum + getBookingPriceNgn(b.tier),
    0
  );

  // Tier mix breakdown across all non-cancelled bookings
  const tierTotals: Record<"intensive" | "standard" | "trial", { sessions: number; revenue: number }> = {
    intensive: { sessions: 0, revenue: 0 },
    standard: { sessions: 0, revenue: 0 },
    trial: { sessions: 0, revenue: 0 },
  };

  for (const b of nonCancelled) {
    const t = b.tier.toLowerCase();
    const key: "intensive" | "standard" | "trial" =
      t === "intensive" ? "intensive" : t === "trial" ? "trial" : "standard";
    tierTotals[key].sessions += 1;
    tierTotals[key].revenue += getBookingPriceNgn(b.tier);
  }

  const totalMixRevenue =
    tierTotals.intensive.revenue +
    tierTotals.standard.revenue +
    tierTotals.trial.revenue;

  const tierMix: TierMixItem[] = [
    {
      id: "intensive",
      label: "Intensive 90m",
      durationLabel: "₦25,000 / session",
      sessions: tierTotals.intensive.sessions,
      revenue: tierTotals.intensive.revenue,
      sharePercent:
        totalMixRevenue > 0
          ? Math.round((tierTotals.intensive.revenue / totalMixRevenue) * 100)
          : 0,
      color: "#2970ff",
    },
    {
      id: "standard",
      label: "Standard 60m",
      durationLabel: "₦15,000 / session",
      sessions: tierTotals.standard.sessions,
      revenue: tierTotals.standard.revenue,
      sharePercent:
        totalMixRevenue > 0
          ? Math.round((tierTotals.standard.revenue / totalMixRevenue) * 100)
          : 0,
      color: "#7ab2ff",
    },
    {
      id: "trial",
      label: "Discovery 30m",
      durationLabel: "₦5,000 / session",
      sessions: tierTotals.trial.sessions,
      revenue: tierTotals.trial.revenue,
      sharePercent:
        totalMixRevenue > 0
          ? Math.round((tierTotals.trial.revenue / totalMixRevenue) * 100)
          : 0,
      color: "#cbdcfb",
    },
  ];

  return {
    totalEarnings,
    hoursTaught,
    activeStudents,
    completionRate,
    avgSessionValue,
    pendingQueueValue,
    pendingCount: pending.length,
    completedCount: completed.length,
    tierMix,
  };
}

// ---------------------------------------------------------------------------
// Deterministic Preview Datasets (Strictly used when ?preview=student|tutor)
// ---------------------------------------------------------------------------

function daysAgoIso(daysAgo: number, hour = 14): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export const DEMO_STUDENT_USER: UserData = {
  uid: "preview-student-amara",
  email: "amara.okafor@cubicle.studio",
  displayName: "Amara Okafor",
  fullName: "Amara Okafor",
  firstName: "Amara",
  role: "student",
  targetLanguage: "French",
  level: "B2",
  experienceLevel: "Upper Intermediate (B2)",
  onboardingComplete: true,
};

export const DEMO_TUTOR_USER: UserData = {
  uid: "preview-tutor-claire",
  email: "claire.dubois@cubicle.studio",
  displayName: "Claire Dubois",
  fullName: "Claire Dubois",
  firstName: "Claire",
  role: "tutor",
  onboardingComplete: true,
};

export function createDemoStudentBookings(): DashboardBooking[] {
  return [
    {
      id: "stu-bk-1",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8492",
      tier: "intensive",
      formattedSchedule: "Today · 17:30 WAT (90 min)",
      scheduledDate: "Today",
      status: "paid",
      createdAt: daysAgoIso(0, 11),
      meetLink: "https://meet.google.com/cub-fr92-vox",
      topic: "DELF B2 Oral Defense & Nuance Drills",
    },
    {
      id: "stu-bk-2",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8510",
      tier: "standard",
      formattedSchedule: "Thu · 19:00 WAT (60 min)",
      scheduledDate: "Thursday",
      status: "pending_payment",
      createdAt: daysAgoIso(1, 16),
      topic: "Executive Negotiation Vocabulary",
    },
    {
      id: "stu-bk-3",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8441",
      tier: "standard",
      formattedSchedule: "Sat · 11:00 WAT (60 min)",
      scheduledDate: "Saturday",
      status: "confirmed",
      createdAt: daysAgoIso(2, 10),
      meetLink: "https://meet.google.com/cub-sat6-flu",
      topic: "Spontaneous Debate & Liaison Rhythm",
    },
    {
      id: "stu-bk-4",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8390",
      tier: "intensive",
      formattedSchedule: "3 days ago · 18:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(3, 18),
      hasFeedback: false,
      topic: "Subjunctive Clauses in Real Time",
    },
    {
      id: "stu-bk-5",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8312",
      tier: "standard",
      formattedSchedule: "5 days ago · 16:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(5, 16),
      hasFeedback: true,
      topic: "Parisian Idioms & Rapid Listening",
    },
    {
      id: "stu-bk-6",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8219",
      tier: "intensive",
      formattedSchedule: "11 days ago · 17:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(11, 17),
      hasFeedback: true,
      topic: "Structured Argumentation Blueprint",
    },
    {
      id: "stu-bk-7",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8105",
      tier: "standard",
      formattedSchedule: "18 days ago · 15:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(18, 15),
      hasFeedback: true,
      topic: "Pronunciation & Nasal Vowels",
    },
    {
      id: "stu-bk-8",
      studentId: DEMO_STUDENT_USER.uid,
      reference: "CUB-8044",
      tier: "trial",
      formattedSchedule: "24 days ago · 14:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(24, 14),
      hasFeedback: true,
      topic: "Trial Speaking Assessment",
    },
  ];
}

export function createDemoTutorBookings(): DashboardBooking[] {
  return [
    {
      id: "tut-bk-1",
      studentId: "stu-amara",
      studentName: "Amara Okafor",
      reference: "CUB-8492",
      tier: "intensive",
      formattedSchedule: "Today · 17:30 WAT (90 min)",
      status: "confirmed",
      createdAt: daysAgoIso(0, 9),
      meetLink: "https://meet.google.com/cub-fr92-vox",
      topic: "DELF B2 Oral Defense",
    },
    {
      id: "tut-bk-2",
      studentId: "stu-tunde",
      studentName: "Tunde Adeyemi",
      reference: "CUB-8514",
      tier: "intensive",
      formattedSchedule: "Tomorrow · 10:00 WAT (90 min)",
      status: "pending_payment",
      createdAt: daysAgoIso(0, 12),
      topic: "C1 Executive Presentation Coaching",
    },
    {
      id: "tut-bk-3",
      studentId: "stu-zainab",
      studentName: "Zainab Bello",
      reference: "CUB-8507",
      tier: "standard",
      formattedSchedule: "Tomorrow · 15:00 WAT (60 min)",
      status: "pending_payment",
      createdAt: daysAgoIso(1, 11),
      topic: "Conversational Fluency Sprint",
    },
    {
      id: "tut-bk-4",
      studentId: "stu-chidi",
      studentName: "Chidi Nwosu",
      reference: "CUB-8465",
      tier: "standard",
      formattedSchedule: "Thu · 18:00 WAT (60 min)",
      status: "paid",
      createdAt: daysAgoIso(1, 15),
      meetLink: "https://meet.google.com/cub-chn4-flu",
      topic: "B1 Grammar Reflex Lab",
    },
    {
      id: "tut-bk-5",
      studentId: "stu-amara",
      studentName: "Amara Okafor",
      reference: "CUB-8390",
      tier: "intensive",
      formattedSchedule: "2 days ago · 18:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(2, 18),
      topic: "Subjunctive Clauses Live",
    },
    {
      id: "tut-bk-6",
      studentId: "stu-kemi",
      studentName: "Kemi Balogun",
      reference: "CUB-8355",
      tier: "standard",
      formattedSchedule: "3 days ago · 13:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(3, 13),
      topic: "Interview Roleplay Prep",
    },
    {
      id: "tut-bk-7",
      studentId: "stu-david",
      studentName: "David Eze",
      reference: "CUB-8321",
      tier: "intensive",
      formattedSchedule: "4 days ago · 16:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(4, 16),
      topic: "TEF Canada Speaking Mock",
    },
    {
      id: "tut-bk-8",
      studentId: "stu-sara",
      studentName: "Sara Mensah",
      reference: "CUB-8290",
      tier: "trial",
      formattedSchedule: "5 days ago · 11:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(5, 11),
      topic: "Free Trial Lesson",
    },
    {
      id: "tut-bk-9",
      studentId: "stu-tunde",
      studentName: "Tunde Adeyemi",
      reference: "CUB-8201",
      tier: "intensive",
      formattedSchedule: "10 days ago · 17:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(10, 17),
      topic: "Boardroom Q&A Simulation",
    },
    {
      id: "tut-bk-10",
      studentId: "stu-zainab",
      studentName: "Zainab Bello",
      reference: "CUB-8140",
      tier: "standard",
      formattedSchedule: "16 days ago · 14:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(16, 14),
      topic: "Pronunciation & Pacing Review",
    },
    {
      id: "tut-bk-11",
      studentId: "stu-kemi",
      studentName: "Kemi Balogun",
      reference: "CUB-8088",
      tier: "standard",
      formattedSchedule: "22 days ago · 12:00 WAT",
      status: "completed",
      createdAt: daysAgoIso(22, 12),
      topic: "Everyday Immersion Dialogue",
    },
  ];
}

// ---------------------------------------------------------------------------
// Sub-Page Pure Analytics & Deterministic Preview Seeds
// ---------------------------------------------------------------------------

export interface WeeklyDayConfig {
  active: boolean;
  startTime: string;
  endTime: string;
}

export interface AvailabilityDayBar {
  dayId: number;
  shortLabel: string;
  label: string;
  active: boolean;
  hours: number;
  startHour: number;
  endHour: number;
}

export interface WeeklyAvailabilitySummary {
  totalWeeklyHours: number;
  activeDaysCount: number;
  estimatedMaxSessions: number;
  dayBars: AvailabilityDayBar[];
}

function parseTimeToHours(timeStr: string): number {
  const [hStr, mStr] = (timeStr || "09:00").split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h + m / 60;
}

const ORDERED_WEEK_DAYS = [
  { id: 1, shortLabel: "Mon", label: "Monday" },
  { id: 2, shortLabel: "Tue", label: "Tuesday" },
  { id: 3, shortLabel: "Wed", label: "Wednesday" },
  { id: 4, shortLabel: "Thu", label: "Thursday" },
  { id: 5, shortLabel: "Fri", label: "Friday" },
  { id: 6, shortLabel: "Sat", label: "Saturday" },
  { id: 0, shortLabel: "Sun", label: "Sunday" },
];

export function computeWeeklyAvailabilitySummary(
  schedule: Record<number, WeeklyDayConfig>
): WeeklyAvailabilitySummary {
  const dayBars: AvailabilityDayBar[] = ORDERED_WEEK_DAYS.map((day) => {
    const cfg = schedule[day.id];
    if (!cfg || !cfg.active) {
      return {
        dayId: day.id,
        shortLabel: day.shortLabel,
        label: day.label,
        active: false,
        hours: 0,
        startHour: 9,
        endHour: 9,
      };
    }
    const startHour = parseTimeToHours(cfg.startTime);
    const endHour = parseTimeToHours(cfg.endTime);
    const hours = Math.max(0, Number((endHour - startHour).toFixed(1)));
    return {
      dayId: day.id,
      shortLabel: day.shortLabel,
      label: day.label,
      active: true,
      hours,
      startHour,
      endHour,
    };
  });

  const totalWeeklyHours = Number(
    dayBars.reduce((sum, d) => sum + d.hours, 0).toFixed(1)
  );
  const activeDaysCount = dayBars.filter((d) => d.active && d.hours > 0).length;
  // Assume 1h session + 15m turnaround buffer (1.25h per standard slot)
  const estimatedMaxSessions = Math.floor(totalWeeklyHours / 1.25);

  return {
    totalWeeklyHours,
    activeDaysCount,
    estimatedMaxSessions,
    dayBars,
  };
}

export interface CohortLanguageShare {
  language: string;
  count: number;
  percent: number;
  color: string;
}

export function computeStudentCohortBreakdown(
  students: Array<{ targetLanguage?: string }>
): CohortLanguageShare[] {
  const palette = ["#0040c1", "#2970ff", "#5c9aff", "#95bfff", "#cbdcfb"];
  const counts = new Map<string, number>();

  for (const s of students) {
    const lang = (s.targetLanguage || "General").trim() || "General";
    counts.set(lang, (counts.get(lang) || 0) + 1);
  }

  const total = students.length || 1;
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([language, count], idx) => ({
      language,
      count,
      percent: Math.round((count / total) * 100),
      color: palette[idx % palette.length],
    }));
}

export interface DemoLearningResource {
  id: string;
  title: string;
  description: string;
  language: string;
  level: string;
  type: "pdf" | "guide" | "vocab" | "drive" | "video";
  url: string;
  createdAt: string;
  uploadedBy?: string;
}

export function createDemoResources(): DemoLearningResource[] {
  return [
    {
      id: "res-1",
      title: "DELF B2 Oral Defense Argument Blueprint",
      description:
        "Structured connectors, counter-argument templates, and 12 timed speaking prompts for upper-intermediate exam poise.",
      language: "French",
      level: "Upper Int (B2)",
      type: "pdf",
      url: "https://drive.google.com",
      createdAt: daysAgoIso(2),
      uploadedBy: "Claire Dubois",
    },
    {
      id: "res-2",
      title: "Subjunctive Triggers & Executive Nuance Guide",
      description:
        "High-frequency conversational triggers with real workplace transcripts and rapid-fire conversion exercises.",
      language: "French",
      level: "Intermediate (B1)",
      type: "guide",
      url: "https://drive.google.com",
      createdAt: daysAgoIso(5),
      uploadedBy: "Claire Dubois",
    },
    {
      id: "res-3",
      title: "Boardroom Negotiation Lexicon (85 Idioms)",
      description:
        "Spaced-repetition vocabulary deck covering diplomacy, pacing, and persuasive transitions in live calls.",
      language: "Spanish",
      level: "Upper Int (B2)",
      type: "vocab",
      url: "https://drive.google.com",
      createdAt: daysAgoIso(8),
      uploadedBy: "Claire Dubois",
    },
    {
      id: "res-4",
      title: "German Case Matrix & TeKaMoLo Syntax Folder",
      description:
        "Interactive Google Drive workbook with color-coded Akkusativ/Dativ tables and audio shadowing files.",
      language: "German",
      level: "Elementary (A2)",
      type: "drive",
      url: "https://drive.google.com",
      createdAt: daysAgoIso(12),
      uploadedBy: "Claire Dubois",
    },
    {
      id: "res-5",
      title: "Executive Pronunciation & Intonation Guide",
      description:
        "Annotated 14-minute pronunciation clinic breaking down stress timing and natural liaison rhythm.",
      language: "English",
      level: "Advanced (C1)",
      type: "video",
      url: "https://drive.google.com",
      createdAt: daysAgoIso(15),
      uploadedBy: "Claire Dubois",
    },
  ];
}

export interface DemoStudentProfile {
  uid: string;
  email: string;
  displayName: string;
  fullName: string;
  role: "student";
  targetLanguage: string;
  experienceLevel: string;
  level: string;
  learningGoal: string;
  whatsapp: string;
  tutorNotes: string;
  createdAt: string;
}

export function createDemoStudents(): DemoStudentProfile[] {
  return [
    {
      uid: "stu-amara",
      email: "amara.okafor@cubicle.studio",
      displayName: "Amara Okafor",
      fullName: "Amara Okafor",
      role: "student",
      targetLanguage: "French",
      experienceLevel: "Upper Intermediate (B2)",
      level: "B2",
      learningGoal: "Pass DELF B2 Oral Defense for Paris relocation",
      whatsapp: "+2348012345678",
      tutorNotes: "Strong natural rhythm; focus next 2 sessions on subjunctive transitions under pressure.",
      createdAt: daysAgoIso(40),
    },
    {
      uid: "stu-tunde",
      email: "tunde.adeyemi@cubicle.studio",
      displayName: "Tunde Adeyemi",
      fullName: "Tunde Adeyemi",
      role: "student",
      targetLanguage: "French",
      experienceLevel: "Advanced (C1)",
      level: "C1",
      learningGoal: "Lead Francophone West Africa board briefings",
      whatsapp: "+2348023456789",
      tutorNotes: "Excellent command of vocabulary. Polishing executive pacing & counter-questions.",
      createdAt: daysAgoIso(32),
    },
    {
      uid: "stu-zainab",
      email: "zainab.bello@cubicle.studio",
      displayName: "Zainab Bello",
      fullName: "Zainab Bello",
      role: "student",
      targetLanguage: "Spanish",
      experienceLevel: "Intermediate (B1)",
      level: "B1",
      learningGoal: "Conversational fluency for Madrid fellowship",
      whatsapp: "+2348034567890",
      tutorNotes: "Consistent attendance. Assign Chapter 4 pretérito vs imperfecto listening clip.",
      createdAt: daysAgoIso(25),
    },
    {
      uid: "stu-chidi",
      email: "chidi.nwosu@cubicle.studio",
      displayName: "Chidi Nwosu",
      fullName: "Chidi Nwosu",
      role: "student",
      targetLanguage: "German",
      experienceLevel: "Intermediate (B1)",
      level: "B1",
      learningGoal: "Goethe B1 certification for Berlin engineering role",
      whatsapp: "+2348045678901",
      tutorNotes: "Solid syntax fundamentals. Drill spontaneous workplace Q&A.",
      createdAt: daysAgoIso(19),
    },
    {
      uid: "stu-kemi",
      email: "kemi.balogun@cubicle.studio",
      displayName: "Kemi Balogun",
      fullName: "Kemi Balogun",
      role: "student",
      targetLanguage: "English",
      experienceLevel: "Upper Intermediate (B2)",
      level: "B2",
      learningGoal: "IELTS 8.0 & UK healthcare interview prep",
      whatsapp: "+2348056789012",
      tutorNotes: "Clear articulation; practice concise 2-minute Part 2 summaries.",
      createdAt: daysAgoIso(14),
    },
    {
      uid: "stu-david",
      email: "david.eze@cubicle.studio",
      displayName: "David Eze",
      fullName: "David Eze",
      role: "student",
      targetLanguage: "French",
      experienceLevel: "Upper Intermediate (B2)",
      level: "B2",
      learningGoal: "TEF Canada Express Entry speaking score",
      whatsapp: "+2348067890123",
      tutorNotes: "Speaks quickly and confidently; focus on Section B persuasive structure.",
      createdAt: daysAgoIso(9),
    },
  ];
}

export interface DemoChatThread {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  tutorId: string;
  tutorName: string;
  lastMessage?: string;
  lastMessageTime?: string;
  archived?: boolean;
  isDeletedStudent?: boolean;
}

export interface DemoChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "student" | "tutor";
  text: string;
  createdAt: string;
}

export function createDemoChatThreads(): DemoChatThread[] {
  return [
    {
      id: "chat_stu-amara",
      studentId: "stu-amara",
      studentName: "Amara Okafor",
      studentEmail: "amara.okafor@cubicle.studio",
      tutorId: "preview-tutor-claire",
      tutorName: "Claire Dubois",
      lastMessage: "I finished the 90-second monologue drill — ready for today's room!",
      lastMessageTime: daysAgoIso(0, 13),
      archived: false,
    },
    {
      id: "chat_stu-tunde",
      studentId: "stu-tunde",
      studentName: "Tunde Adeyemi",
      studentEmail: "tunde.adeyemi@cubicle.studio",
      tutorId: "preview-tutor-claire",
      tutorName: "Claire Dubois",
      lastMessage: "Can we rehearse slides 4–7 of my Dakar keynote tomorrow?",
      lastMessageTime: daysAgoIso(0, 10),
      archived: false,
    },
    {
      id: "chat_stu-zainab",
      studentId: "stu-zainab",
      studentName: "Zainab Bello",
      studentEmail: "zainab.bello@cubicle.studio",
      tutorId: "preview-tutor-claire",
      tutorName: "Claire Dubois",
      lastMessage: "Thanks for uploading the vocabulary deck!",
      lastMessageTime: daysAgoIso(1, 17),
      archived: false,
    },
  ];
}

export function createDemoChatMessagesMap(): Record<string, DemoChatMessage[]> {
  return {
    "chat_stu-amara": [
      {
        id: "msg-1",
        senderId: "preview-tutor-claire",
        senderName: "Claire Dubois",
        senderRole: "tutor",
        text: "Bonjour Amara! Before our 17:30 DELF B2 defense drill, try outlining 3 arguments on remote work policy in French.",
        createdAt: daysAgoIso(0, 10),
      },
      {
        id: "msg-2",
        senderId: "stu-amara",
        senderName: "Amara Okafor",
        senderRole: "student",
        text: "I finished the 90-second monologue drill — ready for today's room! I also flagged two subjunctive phrases I want to verify live.",
        createdAt: daysAgoIso(0, 13),
      },
    ],
    "chat_stu-tunde": [
      {
        id: "msg-3",
        senderId: "stu-tunde",
        senderName: "Tunde Adeyemi",
        senderRole: "student",
        text: "Can we rehearse slides 4–7 of my Dakar keynote tomorrow? I want the Q&A transitions to feel effortless.",
        createdAt: daysAgoIso(0, 10),
      },
    ],
    "chat_stu-zainab": [
      {
        id: "msg-4",
        senderId: "preview-tutor-claire",
        senderName: "Claire Dubois",
        senderRole: "tutor",
        text: "I just published the Boardroom Negotiation Lexicon into your Learning Resources.",
        createdAt: daysAgoIso(1, 16),
      },
      {
        id: "msg-5",
        senderId: "stu-zainab",
        senderName: "Zainab Bello",
        senderRole: "student",
        text: "Thanks for uploading the vocabulary deck!",
        createdAt: daysAgoIso(1, 17),
      },
    ],
  };
}

