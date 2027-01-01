export type BillingMode = "single" | "bundle";
export type LanguageId = "es" | "fr" | "de" | "en";
export type FAQCategory = "all" | "booking" | "payments" | "sessions" | "policy";

export interface PricingTier {
  id: "trial" | "standard" | "intensive";
  name: string;
  tag: string;
  durationMinutes: number;
  singleAmountNgn: number;
  bundleCount: number;
  bundleDiscountRate: number;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
}

export interface FormattedTierPrice {
  formattedPrice: string;
  numericPrice: number;
  subtitle: string;
  savingsLabel: string | null;
}

export interface LanguagePreset {
  id: LanguageId;
  code: string;
  label: string;
  trackName: string;
  levelRange: string;
  roomCode: string;
  focusTag: string;
  headline: string;
  summary: string;
  sampleLine: string;
  ipa: string;
  coachTip: string;
  pitfallWrong: string;
  pitfallRight: string;
  pitfallNote: string;
  topics: string[];
  milestones: { timeline: string; target: string }[];
}

export interface CEFRLevel {
  level: "A1" | "A2" | "B1" | "B2" | "C1";
  title: string;
  timeline: string;
  capability: string;
  dialogue: string;
  benchmark: string;
}

export interface TestimonialItem {
  name: string;
  role: string;
  city: string;
  track: string;
  quote: string;
}

export interface EditorialBriefing {
  slug: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  takeaways: string[];
  featured?: boolean;
}

export interface FAQItem {
  id: string;
  category: Exclude<FAQCategory, "all">;
  question: string;
  answer: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "trial",
    name: "Free Trial",
    tag: "Free",
    durationMinutes: 30,
    singleAmountNgn: 0,
    bundleCount: 1,
    bundleDiscountRate: 0,
    description:
      "Meet your tutor, check your level, and map a simple study plan.",
    features: [
      "30-min Google Meet lesson",
      "Speaking level check",
      "Custom study plan",
      "WhatsApp intro",
    ],
    cta: "Book Free Trial",
    highlighted: false,
  },
  {
    id: "standard",
    name: "Standard",
    tag: "Popular",
    durationMinutes: 60,
    singleAmountNgn: 15000,
    bundleCount: 4,
    bundleDiscountRate: 0.1,
    description:
      "One-hour 1-on-1 speaking lessons for steady weekly progress.",
    features: [
      "60-min live 1-on-1 lesson",
      "Custom lesson focus",
      "Instant Google Meet link",
      "WhatsApp recap notes",
      "Free 24h reschedule",
    ],
    cta: "Book Standard",
    highlighted: true,
  },
  {
    id: "intensive",
    name: "Intensive",
    tag: "90 Min",
    durationMinutes: 90,
    singleAmountNgn: 25000,
    bundleCount: 4,
    bundleDiscountRate: 0.1,
    description:
      "90-minute sessions for DELE/TEF/Goethe exams and interview prep.",
    features: [
      "90-min live 1-on-1 lesson",
      "Writing & pronunciation feedback",
      "Session recording archive",
      "Priority WhatsApp review",
      "Free 24h reschedule",
    ],
    cta: "Book Intensive",
    highlighted: false,
  },
];

export function formatNgn(amount: number): string {
  if (amount <= 0) return "₦0";
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function computeTierPricing(
  tier: PricingTier,
  mode: BillingMode
): FormattedTierPrice {
  if (tier.singleAmountNgn === 0) {
    return {
      formattedPrice: "₦0",
      numericPrice: 0,
      subtitle: `${tier.durationMinutes} min · First session`,
      savingsLabel: null,
    };
  }

  if (mode === "single") {
    return {
      formattedPrice: formatNgn(tier.singleAmountNgn),
      numericPrice: tier.singleAmountNgn,
      subtitle: `per ${tier.durationMinutes}-min session`,
      savingsLabel: null,
    };
  }

  const rawTotal = tier.singleAmountNgn * tier.bundleCount;
  const discountedTotal = Math.round(rawTotal * (1 - tier.bundleDiscountRate));
  const savedAmount = rawTotal - discountedTotal;

  return {
    formattedPrice: formatNgn(discountedTotal),
    numericPrice: discountedTotal,
    subtitle: `${tier.bundleCount} × ${tier.durationMinutes}-min pack`,
    savingsLabel: `Save ${formatNgn(savedAmount)}`,
  };
}

export const LANGUAGE_PRESETS: LanguagePreset[] = [
  {
    id: "es",
    code: "01",
    label: "Spanish",
    trackName: "Spanish · DELE",
    levelRange: "A1 – C1",
    roomCode: "meet.google.com/cub-esp",
    focusTag: "DELE & Fluency",
    headline: "Think in Spanish—never translate word by word.",
    summary:
      "Practice natural rhythm, subjunctive triggers, and past-tense storytelling with a native tutor.",
    sampleLine: "¿Nos pone dos cafés con leche, por favor?",
    ipa: "[nos ˈpone ðos kaˈfes kõn ˈlet͡ʃe, poɾ faˈβoɾ]",
    coachTip:
      "Tap the 'r' lightly and soften the 'd' between vowels toward a soft 'th'.",
    pitfallWrong: "Yo sabo la respuesta",
    pitfallRight: "Yo sé la respuesta",
    pitfallNote:
      "Saber is irregular in the first person ('yo sé').",
    topics: ["Subjunctive Triggers", "DELE Oral Mock", "Business Idioms"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Natural greetings & present tense" },
      { timeline: "Weeks 4–7", target: "Pretérito vs. Imperfecto flow" },
      { timeline: "Weeks 8–12", target: "DELE B2 oral readiness" },
    ],
  },
  {
    id: "fr",
    code: "02",
    label: "French",
    trackName: "French · TEF",
    levelRange: "A2 – B2",
    roomCode: "meet.google.com/cub-fra",
    focusTag: "TEF Canada CLB 7+",
    headline: "Speak naturally and pass TEF Express Entry oral exams.",
    summary:
      "Built for immigration candidates and professionals focusing on speaking speed, liaisons, and TEF Section A/B.",
    sampleLine: "Un croissant chaud et une carafe d'eau, s'il vous plaît.",
    ipa: "[œ̃ kʁwa.sɑ̃ ʃo e yn ka.ʁaf do sil vu plɛ]",
    coachTip:
      "Keep the nasal /œ̃/ relaxed and glide smoothly across linked consonants.",
    pitfallWrong: "Je suis excité pour le projet",
    pitfallRight: "J'ai vraiment hâte de commencer",
    pitfallNote:
      "Use 'avoir hâte' instead of 'excité' in professional French.",
    topics: ["TEF Section A & B", "Passé Composé Flow", "Diplomatic Tone"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Clean liaisons & everyday speech" },
      { timeline: "Weeks 4–7", target: "TEF Section B arguments" },
      { timeline: "Weeks 8–12", target: "CLB 7+ mock test consistency" },
    ],
  },
  {
    id: "de",
    code: "03",
    label: "German",
    trackName: "German · Goethe",
    levelRange: "A1 – B2",
    roomCode: "meet.google.com/cub-deu",
    focusTag: "Goethe B1 / B2",
    headline: "Turn German grammar into spoken habit.",
    summary:
      "Learn the four cases, TeKaMoLo word order, and Konjunktiv II through live speaking drills.",
    sampleLine: "Könnten Sie das bitte noch einmal wiederholen?",
    ipa: "[ˈkœntn̩ ziː das ˈbɪtə nɔx ˈaɪ̯nmaːl viːdɐˈhoːlən]",
    coachTip:
      "Round your lips forward on /œ/ and keep stressed vowel starts crisp.",
    pitfallWrong: "Ich bin heiß heute",
    pitfallRight: "Mir ist heute warm",
    pitfallNote:
      "Use the dative ('Mir ist warm') when talking about feeling hot or cold.",
    topics: ["Four-Case Reflex", "TeKaMoLo Word Order", "Goethe Sprechen"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Everyday errands & introductions" },
      { timeline: "Weeks 4–7", target: "Akkusativ vs. Dativ endings" },
      { timeline: "Weeks 8–12", target: "Goethe B1/B2 speaking prep" },
    ],
  },
  {
    id: "en",
    code: "04",
    label: "English",
    trackName: "Business English",
    levelRange: "B2 – C2",
    roomCode: "meet.google.com/cub-eng",
    focusTag: "Work & Presentations",
    headline: "Speak clearly and concisely in any meeting.",
    summary:
      "For professionals improving clarity, pacing, and everyday confidence at work.",
    sampleLine: "Let's align on the third-quarter rollout before Friday.",
    ipa: "[lɛts əˈlaɪn ɒn ðə θɜːd ˈkwɔːtə ˈrəʊlaʊt]",
    coachTip:
      "Finish final consonants clearly and pause instead of using filler words.",
    pitfallWrong: "Kindly revert back and explain me the slide",
    pitfallRight: "Please follow up and walk me through the slide",
    pitfallNote:
      "Drop redundant words and use natural verb-preposition pairs.",
    topics: ["Investor Pitches", "Pacing & Pausing", "Nuanced Persuasion"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Fewer filler words in meetings" },
      { timeline: "Weeks 4–7", target: "Clear summaries & Q&A handling" },
      { timeline: "Weeks 8–12", target: "Confident presentations" },
    ],
  },
];

export const CEFR_LEVELS: CEFRLevel[] = [
  {
    level: "A1",
    title: "Foundational",
    timeline: "Weeks 1–3",
    capability:
      "Handle introductions, ordering, and simple daily requests.",
    dialogue: "— ¿Nos trae la cuenta y dos cafés con leche, por favor?",
    benchmark: "DELE / Goethe A1 Oral",
  },
  {
    level: "A2",
    title: "Conversational",
    timeline: "Weeks 4–6",
    capability:
      "Talk about past trips, routines, and weekend plans.",
    dialogue: "— El fin de semana pasado viajamos al norte y el clima estuvo perfecto.",
    benchmark: "DELE A2 · Everyday Fluency",
  },
  {
    level: "B1",
    title: "Independent",
    timeline: "Weeks 7–10",
    capability:
      "Share opinions, take phone calls, and handle work conversations.",
    dialogue: "— No creo que esa sea la mejor ruta si consideramos los plazos actuales.",
    benchmark: "TEF Section A · Goethe B1",
  },
  {
    level: "B2",
    title: "Upper-Intermediate",
    timeline: "Weeks 11–16",
    capability:
      "Lead client reviews, explain trade-offs, and use complex tenses accurately.",
    dialogue: "— Aunque haya cambios regulatorios, propongo lanzar el piloto este mes.",
    benchmark: "DELE B2 · TEF CLB 7+",
  },
  {
    level: "C1",
    title: "Advanced",
    timeline: "Weeks 17+",
    capability:
      "Handle nuanced debates, idioms, and high-stakes presentations fluently.",
    dialogue: "— Huelga decir que la alineación temprana definirá el resultado del trimestre.",
    benchmark: "DELE C1 · Advanced",
  },
];

export const TESTIMONIALS_ROW_ONE: TestimonialItem[] = [
  {
    name: "Tunde Adeyemi",
    role: "Product Lead",
    city: "Lagos",
    track: "French TEF Track",
    quote:
      "Six weeks of live dialogue got me from hesitant phrases to passing TEF Canada CLB 7 on my first try.",
  },
  {
    name: "Elena Navarro",
    role: "Strategy Consultant",
    city: "Madrid",
    track: "Business English",
    quote:
      "No mindless streak games. Just sixty focused minutes with a tutor who fixed my pacing in week two.",
  },
  {
    name: "Chidi Okafor",
    role: "Systems Architect",
    city: "Berlin",
    track: "German Goethe B2",
    quote:
      "German cases finally clicked once we practiced them aloud instead of filling out worksheets.",
  },
  {
    name: "Amara Nwosu",
    role: "Founder",
    city: "London",
    track: "Spanish DELE",
    quote:
      "Booking takes ten seconds, the Meet link arrives right away, and the WhatsApp recap keeps me on track.",
  },
];

export const TESTIMONIALS_ROW_TWO: TestimonialItem[] = [
  {
    name: "Marcus Weber",
    role: "Operations Director",
    city: "Munich",
    track: "Business English",
    quote:
      "Every lesson is built around my upcoming presentations. Better than any pre-recorded app.",
  },
  {
    name: "Zainab Bello",
    role: "Immigration Applicant",
    city: "Abuja",
    track: "French TEF Track",
    quote:
      "Rescheduling around late work calls takes one tap. No wasted credits.",
  },
  {
    name: "Lucas Moreau",
    role: "Venture Analyst",
    city: "Paris",
    track: "Spanish DELE",
    quote:
      "By lesson four I stopped translating in my head. My Spanish contacts noticed immediately.",
  },
  {
    name: "Nadia Kouri",
    role: "Clinical Researcher",
    city: "Toronto",
    track: "French TEF Track",
    quote:
      "The WhatsApp voice notes and corrections made daily practice easy on my commute.",
  },
];

export const EDITORIAL_BRIEFINGS: EditorialBriefing[] = [
  {
    slug: "why-live-speaking-beats-streaks",
    category: "Methodology",
    date: "Apr 2026",
    readTime: "4 min read",
    title: "Why 60 Live Minutes Beat 90 Days of App Streaks",
    excerpt:
      "Tap-to-match apps train recognition. Real fluency requires speaking in real time.",
    takeaways: [
      "Speaking builds different skills than silent multiple-choice drills.",
      "Early feedback fixes pronunciation and grammar habits faster.",
      "One 60-minute lesson produces over 3,000 spoken words.",
    ],
    featured: true,
  },
  {
    slug: "tef-canada-oral-precision",
    category: "Exam Prep",
    date: "Apr 2026",
    readTime: "3 min read",
    title: "TEF Section B: Persuade an Examiner in Four Minutes",
    excerpt:
      "Clear transitions and steady pacing help you reach CLB 7+ without memorized scripts.",
    takeaways: [
      "Open with a clear stance and two brief concessions.",
      "Back up each reply with a concrete example.",
    ],
  },
  {
    slug: "german-case-reflexes",
    category: "Grammar",
    date: "Mar 2026",
    readTime: "5 min read",
    title: "Making German Akkusativ & Dativ Feel Natural",
    excerpt:
      "Skip the declension charts and learn preposition patterns by speaking aloud.",
    takeaways: [
      "Group prepositions by movement vs. static location.",
      "Practice full phrases instead of isolated words.",
    ],
  },
  {
    slug: "executive-pausing-english",
    category: "English",
    date: "Mar 2026",
    readTime: "3 min read",
    title: "Drop Filler Words for Clearer Meetings",
    excerpt:
      "A short pause sounds clearer and calmer than rushing through sentences.",
    takeaways: [
      "Replace 'um' and 'kind of' with a brief breath.",
      "End statements on a clear downward tone.",
    ],
  },
];

export const HOME_FAQS: FAQItem[] = [
  {
    id: "trial",
    category: "booking",
    question: "How does the free 30-minute trial work?",
    answer:
      "Pick a time slot and get your Google Meet link right away—no card required. You'll speak with a tutor and leave with a simple study plan.",
  },
  {
    id: "subscriptions",
    category: "payments",
    question: "Is there a monthly subscription?",
    answer:
      "No. Pay per lesson or buy a 4-session pack to save 10% with no auto-renewal.",
  },
  {
    id: "software",
    category: "sessions",
    question: "Do I need to download any software?",
    answer:
      "No. Lessons run on Google Meet, with recap notes sent on WhatsApp.",
  },
  {
    id: "reschedule",
    category: "policy",
    question: "Can I reschedule a lesson?",
    answer:
      "Yes. Move any paid lesson for free up to 24 hours before it starts from your dashboard.",
  },
  {
    id: "languages",
    category: "sessions",
    question: "Which languages and exams do you cover?",
    answer:
      "Spanish (DELE), French (TEF), German (Goethe), and Business English from A1 to C1.",
  },
];

export const EXTENDED_FAQS: FAQItem[] = [
  ...HOME_FAQS,
  {
    id: "tutor-matching",
    category: "booking",
    question: "Will I have the same tutor every time?",
    answer:
      "Yes. You keep one dedicated tutor who tracks your progress week to week, and you can switch tracks anytime.",
  },
  {
    id: "whatsapp-recaps",
    category: "sessions",
    question: "What's in the WhatsApp recap?",
    answer:
      "Within an hour after class, your tutor sends phrase corrections, pronunciation notes, and one short speaking prompt.",
  },
  {
    id: "payment-methods",
    category: "payments",
    question: "How do I pay for lessons?",
    answer:
      "Paid lessons and 4-session packs settle via Paystack with local Naira cards, bank transfers, or Visa/Mastercard.",
  },
  {
    id: "tutor-guarantee",
    category: "policy",
    question: "What if my tutor has to reschedule?",
    answer:
      "You get priority rebooking or a full credit plus a bonus lesson credit.",
  },
];

export function filterFaqs(items: FAQItem[], category: FAQCategory): FAQItem[] {
  if (category === "all") return items;
  return items.filter((item) => item.category === category);
}

export function searchFaqs(
  items: FAQItem[],
  category: FAQCategory,
  query: string
): FAQItem[] {
  const scoped = filterFaqs(items, category);
  const normalized = query.trim().toLowerCase();
  if (!normalized) return scoped;
  return scoped.filter(
    (item) =>
      item.question.toLowerCase().includes(normalized) ||
      item.answer.toLowerCase().includes(normalized)
  );
}

export interface StudyPlanEstimate {
  monthlySessions: number;
  monthlyHours: number;
  rawMonthlyNgn: number;
  discountedMonthlyNgn: number;
  monthlySavingsNgn: number;
  cefrMilestoneLabel: string;
}

export function computeStudyPlanEstimate(
  tierId: "standard" | "intensive",
  sessionsPerWeek: 1 | 2 | 3
): StudyPlanEstimate {
  const tier =
    PRICING_TIERS.find((t) => t.id === tierId) ||
    PRICING_TIERS.find((t) => t.id === "standard")!;
  const monthlySessions = sessionsPerWeek * 4;
  const monthlyHours = Number(
    ((monthlySessions * tier.durationMinutes) / 60).toFixed(1)
  );
  const rawMonthlyNgn = monthlySessions * tier.singleAmountNgn;
  const discountedMonthlyNgn = Math.round(
    rawMonthlyNgn * (1 - tier.bundleDiscountRate)
  );
  const monthlySavingsNgn = rawMonthlyNgn - discountedMonthlyNgn;

  const cefrMilestoneLabel =
    sessionsPerWeek === 3
      ? "1 full CEFR band in ~6–8 weeks"
      : sessionsPerWeek === 2
        ? "1 full CEFR band in ~10–12 weeks"
        : "Steady conversational lift in ~14–16 weeks";

  return {
    monthlySessions,
    monthlyHours,
    rawMonthlyNgn,
    discountedMonthlyNgn,
    monthlySavingsNgn,
    cefrMilestoneLabel,
  };
}

export function validateQuickStartEmail(raw: string): {
  valid: boolean;
  normalized: string;
  error: string | null;
} {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return { valid: false, normalized: "", error: "Please enter your email address." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: "Please enter a valid email address.",
    };
  }
  return { valid: true, normalized, error: null };
}

export function getLanguagePreset(id: LanguageId): LanguagePreset {
  return LANGUAGE_PRESETS.find((preset) => preset.id === id) || LANGUAGE_PRESETS[0];
}

export interface ImmersionComparisonState {
  clampedPercent: number;
  spokenRatioPercent: number;
  monthlyWordsSpoken: number;
  dominantMode: "Passive App" | "Hybrid Practice" | "Live 1-on-1 Room";
}

export function computeImmersionComparison(
  liveSharePercent: number
): ImmersionComparisonState {
  const clampedPercent = Math.max(0, Math.min(100, Math.round(liveSharePercent)));
  const spokenRatioPercent = Math.round(8 + (clampedPercent / 100) * 66);
  const monthlyWordsSpoken = Math.round(420 + (clampedPercent / 100) * 12380);
  const dominantMode: ImmersionComparisonState["dominantMode"] =
    clampedPercent >= 65
      ? "Live 1-on-1 Room"
      : clampedPercent <= 35
        ? "Passive App"
        : "Hybrid Practice";

  return {
    clampedPercent,
    spokenRatioPercent,
    monthlyWordsSpoken,
    dominantMode,
  };
}

export interface SessionAnatomyStage {
  id: string;
  index: string;
  startMinute: number;
  endMinute: number;
  label: string;
  headline: string;
  studentTalkPercent: number;
  promptLine: string;
  coachNote: string;
  waveform: number[];
}

export const SESSION_ANATOMY_STAGES: SessionAnatomyStage[] = [
  {
    id: "warmup",
    index: "01",
    startMinute: 0,
    endMinute: 8,
    label: "Warm-Up",
    headline: "Ease into the language in the first eight minutes.",
    studentTalkPercent: 62,
    promptLine: "“Tell me about the most unexpected moment from your week so far.”",
    coachNote: "Gets you speaking naturally before tougher topics.",
    waveform: [28, 46, 62, 42, 74, 52, 38, 66, 48, 34, 58, 44],
  },
  {
    id: "dialogue",
    index: "02",
    startMinute: 8,
    endMinute: 34,
    label: "Live Dialogue",
    headline: "Unscripted conversation built around your goals.",
    studentTalkPercent: 76,
    promptLine: "“Walk me through your proposal as if we’re in Tuesday’s meeting.”",
    coachNote: "Notes taken on the side so your flow isn’t interrupted.",
    waveform: [52, 86, 68, 94, 78, 60, 88, 96, 72, 84, 64, 76],
  },
  {
    id: "recast",
    index: "03",
    startMinute: 34,
    endMinute: 50,
    label: "Corrections",
    headline: "Fix phrasing, tenses, and pronunciation live.",
    studentTalkPercent: 68,
    promptLine: "“Swap ‘yo sabo’ for ‘yo sé’—now try that sentence again.”",
    coachNote: "Quick repetition locks in natural phrasing.",
    waveform: [42, 72, 92, 54, 84, 96, 48, 76, 88, 52, 70, 62],
  },
  {
    id: "pressure",
    index: "04",
    startMinute: 50,
    endMinute: 57,
    label: "Timed Practice",
    headline: "Practice responding calmly under real timing.",
    studentTalkPercent: 82,
    promptLine: "“Two-minute TEF / DELE round—explain and defend your view.”",
    coachNote: "Builds confidence with follow-up questions.",
    waveform: [68, 92, 84, 98, 90, 78, 96, 88, 94, 82, 86, 74],
  },
  {
    id: "recap",
    index: "05",
    startMinute: 57,
    endMinute: 60,
    label: "WhatsApp Recap",
    headline: "Leave with phrase upgrades and one short prompt.",
    studentTalkPercent: 54,
    promptLine: "“Recap sent: 6 phrase upgrades + a 3-minute speaking prompt.”",
    coachNote: "Sent on WhatsApp within an hour after class.",
    waveform: [36, 54, 48, 64, 52, 40, 58, 46, 38, 50, 42, 30],
  },
];

export function getSessionStageAtMinute(minute: number): SessionAnatomyStage {
  const clamped = Math.max(0, Math.min(60, Math.round(minute)));
  for (let i = SESSION_ANATOMY_STAGES.length - 1; i >= 0; i -= 1) {
    const stage = SESSION_ANATOMY_STAGES[i];
    if (clamped >= stage.startMinute) {
      return stage;
    }
  }
  return SESSION_ANATOMY_STAGES[0];
}

export type CompetitorMode = "schools" | "apps";

export interface ComparisonMetricBar {
  id: string;
  label: string;
  cubicleDisplay: string;
  competitorDisplay: string;
  cubicleFill: number;
  competitorFill: number;
  takeaway: string;
}

export function computeComparisonMetrics(
  competitor: CompetitorMode
): ComparisonMetricBar[] {
  if (competitor === "schools") {
    return [
      {
        id: "speaking-time",
        label: "Speaking Time per 60m Class",
        cubicleDisplay: "44 min",
        competitorDisplay: "6 min",
        cubicleFill: 92,
        competitorFill: 16,
        takeaway: "Private 1-on-1 time vs. sharing with 12–18 classmates.",
      },
      {
        id: "correction-speed",
        label: "Pronunciation Feedback",
        cubicleDisplay: "Live · 1-on-1",
        competitorDisplay: "Rare / Group",
        cubicleFill: 96,
        competitorFill: 26,
        takeaway: "Corrections tailored directly to how you speak.",
      },
      {
        id: "schedule-flex",
        label: "Rescheduling",
        cubicleDisplay: "24h Free Shift",
        competitorDisplay: "Fixed Cohort",
        cubicleFill: 94,
        competitorFill: 20,
        takeaway: "Move lessons around work without losing credits.",
      },
      {
        id: "commitment",
        label: "Commitment",
        cubicleDisplay: "Pay Per Lesson",
        competitorDisplay: "12-Week Term",
        cubicleFill: 95,
        competitorFill: 22,
        takeaway: "Book one lesson or save 10% on a 4-session pack.",
      },
    ];
  }

  return [
    {
      id: "speaking-time",
      label: "Spoken Dialogue per Hour",
      cubicleDisplay: "44 min",
      competitorDisplay: "0–3 min",
      cubicleFill: 92,
      competitorFill: 8,
      takeaway: "Real conversation vs. multiple-choice tapping.",
    },
    {
      id: "correction-speed",
      label: "Context & Nuance",
      cubicleDisplay: "Native Tutor",
      competitorDisplay: "Static Script",
      cubicleFill: 96,
      competitorFill: 18,
      takeaway: "Tutors catch tone shifts and false friends apps miss.",
    },
    {
      id: "exam-readiness",
      label: "Exam & Work Prep",
      cubicleDisplay: "DELE / TEF / B2",
      competitorDisplay: "Generic Drills",
      cubicleFill: 94,
      competitorFill: 14,
      takeaway: "Mock oral rounds modeled on real exams.",
    },
    {
      id: "billing",
      label: "Billing",
      cubicleDisplay: "No Auto-Renew",
      competitorDisplay: "Annual Auto-Bill",
      cubicleFill: 95,
      competitorFill: 24,
      takeaway: "Only pay for the lessons you book.",
    },
  ];
}

