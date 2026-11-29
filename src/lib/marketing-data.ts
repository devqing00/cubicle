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
    name: "Discovery Trial",
    tag: "Complimentary",
    durationMinutes: 30,
    singleAmountNgn: 0,
    bundleCount: 1,
    bundleDiscountRate: 0,
    description:
      "Meet your dedicated tutor live, calibrate your exact speaking level, and map your next twelve weeks—no card required.",
    features: [
      "30-minute private Google Meet diagnostic",
      "Instant CEFR level & accent assessment",
      "Custom 12-week fluency roadmap",
      "Direct WhatsApp tutor introduction",
    ],
    cta: "Claim Free Trial",
    highlighted: false,
  },
  {
    id: "standard",
    name: "Focused Mastery",
    tag: "Most Popular",
    durationMinutes: 60,
    singleAmountNgn: 15000,
    bundleCount: 4,
    bundleDiscountRate: 0.1,
    description:
      "Our signature one-hour speaking studio for professionals, relocation candidates, and ambitious conversationalists.",
    features: [
      "60-minute live 1-on-1 immersion",
      "Pre-session goal & topic calibration",
      "Instant Google Meet room link",
      "Post-class WhatsApp vocabulary notes",
      "24-hour penalty-free rescheduling",
    ],
    cta: "Book Focused Session",
    highlighted: true,
  },
  {
    id: "intensive",
    name: "Executive Intensive",
    tag: "Best Choice",
    durationMinutes: 90,
    singleAmountNgn: 25000,
    bundleCount: 4,
    bundleDiscountRate: 0.1,
    description:
      "Deep-dive 90-minute coaching built for DELE/TEF/Goethe exam sprints, boardroom pitches, and high-stakes interviews.",
    features: [
      "90-minute uninterrupted tutor immersion",
      "Live writing, idiom & accent refinement",
      "Recorded session archive in your portal",
      "Priority WhatsApp review between classes",
      "24-hour penalty-free rescheduling",
    ],
    cta: "Book Executive Session",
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
    trackName: "Spanish Conversational & DELE",
    levelRange: "A1 – C1",
    roomCode: "meet.google.com/cub-esp",
    focusTag: "DELE & Fluency",
    headline: "Think in Spanish—never translate word by word.",
    summary:
      "Master crisp Madrid café cadence, subjunctive triggers, and effortless past-tense storytelling with native coaching.",
    sampleLine: "¿Nos pone dos cafés con leche, por favor?",
    ipa: "[nos ˈpone ðos kaˈfes kõn ˈlet͡ʃe, poɾ faˈβoɾ]",
    coachTip:
      "Tap the rolled 'r' lightly on the alveolar ridge and soften the intervocalic 'd' toward a gentle 'th'.",
    pitfallWrong: "Yo sabo la respuesta",
    pitfallRight: "Yo sé la respuesta",
    pitfallNote:
      "Saber takes an irregular first-person root ('yo sé')—native speakers notice this immediately.",
    topics: ["Subjunctive Triggers", "DELE Oral Mock", "Business Idioms"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Natural greetings & fluid present-tense dialogue" },
      { timeline: "Weeks 4–7", target: "Instinctive Pretérito vs. Imperfecto contrast" },
      { timeline: "Weeks 8–12", target: "DELE B2 oral readiness under live timing" },
    ],
  },
  {
    id: "fr",
    code: "02",
    label: "French",
    trackName: "French TEF & Express Entry",
    levelRange: "A2 – B2",
    roomCode: "meet.google.com/cub-fra",
    focusTag: "TEF Canada CLB 7+",
    headline: "Speak with natural Parisian rhythm and pass Express Entry oral exams.",
    summary:
      "Built for immigration candidates and francophone executives targeting rapid oral agility, liaison accuracy, and TEF Section A/B mastery.",
    sampleLine: "Un croissant chaud et une carafe d'eau, s'il vous plaît.",
    ipa: "[œ̃ kʁwa.sɑ̃ ʃo e yn ka.ʁaf do sil vu plɛ]",
    coachTip:
      "Keep the nasal /œ̃/ relaxed while gliding smoothly through linked consonants without breaking breath.",
    pitfallWrong: "Je suis excité pour le projet",
    pitfallRight: "J'ai vraiment hâte de commencer",
    pitfallNote:
      "Avoid the classic false friend 'excité' in professional French; 'avoir hâte' expresses genuine enthusiasm.",
    topics: ["TEF Section A & B", "Passé Composé Flow", "Diplomatic Tone"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Clean liaison habits & spontaneous small talk" },
      { timeline: "Weeks 4–7", target: "Structured argumentation for TEF Section B" },
      { timeline: "Weeks 8–12", target: "CLB 7+ oral simulation consistency" },
    ],
  },
  {
    id: "de",
    code: "03",
    label: "German",
    trackName: "German Goethe-Zertifikat",
    levelRange: "A1 – B2",
    roomCode: "meet.google.com/cub-deu",
    focusTag: "Goethe B1 / B2",
    headline: "Turn German grammar from a puzzle into muscle memory.",
    summary:
      "Demystify the four cases, TeKaMoLo word order, and crisp Konjunktiv II phrasing through live conversational drilling.",
    sampleLine: "Könnten Sie das bitte noch einmal wiederholen?",
    ipa: "[ˈkœntn̩ ziː das ˈbɪtə nɔx ˈaɪ̯nmaːl viːdɐˈhoːlən]",
    coachTip:
      "Round your lips forward on /œ/ and keep crisp glottal clarity before stressed vowel starts.",
    pitfallWrong: "Ich bin heiß heute",
    pitfallRight: "Mir ist heute warm",
    pitfallNote:
      "Ambient temperature takes a dative construction in German ('Mir ist warm'), preventing an awkward faux pas.",
    topics: ["Four-Case Reflex", "TeKaMoLo Word Order", "Goethe Sprechen"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Confident everyday Berlin errands & introductions" },
      { timeline: "Weeks 4–7", target: "Accurate Akkusativ vs. Dativ endings in real time" },
      { timeline: "Weeks 8–12", target: "Goethe B1/B2 Sprechen exam poise" },
    ],
  },
  {
    id: "en",
    code: "04",
    label: "English",
    trackName: "Executive Business English",
    levelRange: "B2 – C2",
    roomCode: "meet.google.com/cub-eng",
    focusTag: "Boardroom Clarity",
    headline: "Speak with unhurried authority in every global room.",
    summary:
      "Designed for founders, engineers, and senior leaders refining executive presence, concise storytelling, and stakeholder persuasion.",
    sampleLine: "Let's align on the third-quarter rollout before Friday.",
    ipa: "[lɛts əˈlaɪn ɒn ðə θɜːd ˈkwɔːtə ˈrəʊlaʊt]",
    coachTip:
      "Land your final consonants cleanly and trade filler words for deliberate 300ms strategic pauses.",
    pitfallWrong: "Kindly revert back and explain me the slide",
    pitfallRight: "Please follow up and walk me through the slide",
    pitfallNote:
      "Trim redundant phrasing and pair verbs with crisp prepositions that signal native executive polish.",
    topics: ["Investor Pitches", "Pacing & Pausing", "Nuanced Persuasion"],
    milestones: [
      { timeline: "Weeks 1–3", target: "Fewer filler words during fast-paced updates" },
      { timeline: "Weeks 4–7", target: "Concise executive summaries & tough Q&A handling" },
      { timeline: "Weeks 8–12", target: "Confident keynote & negotiation delivery" },
    ],
  },
];

export const CEFR_LEVELS: CEFRLevel[] = [
  {
    level: "A1",
    title: "Foundational",
    timeline: "Weeks 1–3",
    capability:
      "Navigate introductions, café orders, and everyday requests without freezing or falling back to English.",
    dialogue: "— ¿Nos trae la cuenta y dos cafés con leche, por favor?",
    benchmark: "DELE / Goethe A1 Oral",
  },
  {
    level: "A2",
    title: "Conversational",
    timeline: "Weeks 4–6",
    capability:
      "Tell clear stories about past trips, work routines, and weekend plans with natural tempo.",
    dialogue: "— El fin de semana pasado viajamos al norte y el clima estuvo perfecto.",
    benchmark: "DELE A2 · Everyday Fluency",
  },
  {
    level: "B1",
    title: "Independent",
    timeline: "Weeks 7–10",
    capability:
      "Defend opinions, navigate unexpected phone calls, and handle workplace coordination smoothly.",
    dialogue: "— No creo que esa sea la mejor ruta si consideramos los plazos actuales.",
    benchmark: "TEF Section A · Goethe B1",
  },
  {
    level: "B2",
    title: "Executive Working",
    timeline: "Weeks 11–16",
    capability:
      "Lead client reviews, present trade-offs, and use subjunctive structures accurately under pressure.",
    dialogue: "— Aunque haya cambios regulatorios, propongo lanzar el piloto este mes.",
    benchmark: "DELE B2 · TEF CLB 7+",
  },
  {
    level: "C1",
    title: "Near-Native Fluency",
    timeline: "Weeks 17+",
    capability:
      "Deliver nuanced negotiations, cultural idioms, and high-stakes presentations without hesitation.",
    dialogue: "— Huelga decir que la alineación temprana definirá el resultado del trimestre.",
    benchmark: "DELE C1 · Executive Tier",
  },
];

export const TESTIMONIALS_ROW_ONE: TestimonialItem[] = [
  {
    name: "Tunde Adeyemi",
    role: "Product Lead",
    city: "Lagos",
    track: "French TEF Track",
    quote:
      "Six weeks of live dialogue got me from hesitant phrases to passing TEF Canada CLB 7 on my very first sitting.",
  },
  {
    name: "Elena Navarro",
    role: "Strategy Consultant",
    city: "Madrid",
    track: "Executive English",
    quote:
      "No mindless streak games. Just sixty sharp minutes with a tutor who fixed my boardroom cadence in week two.",
  },
  {
    name: "Chidi Okafor",
    role: "Systems Architect",
    city: "Berlin",
    track: "German Goethe B2",
    quote:
      "German cases finally clicked once we drilled them aloud in real scenarios instead of filling out passive worksheets.",
  },
  {
    name: "Amara Nwosu",
    role: "Founder",
    city: "London",
    track: "Spanish DELE",
    quote:
      "Booking takes ten seconds, the Meet link lands immediately, and the WhatsApp recap keeps me sharp all week.",
  },
];

export const TESTIMONIALS_ROW_TWO: TestimonialItem[] = [
  {
    name: "Marcus Weber",
    role: "Operations Director",
    city: "Munich",
    track: "Executive English",
    quote:
      "Every minute is customized to my upcoming quarterly briefing. Worth ten times any pre-recorded subscription.",
  },
  {
    name: "Zainab Bello",
    role: "Immigration Applicant",
    city: "Abuja",
    track: "French TEF Track",
    quote:
      "Rescheduling around late client calls takes one tap. No guilt, no wasted credits, total focus in class.",
  },
  {
    name: "Lucas Moreau",
    role: "Venture Analyst",
    city: "Paris",
    track: "Spanish DELE",
    quote:
      "By lesson four I stopped translating in my head. My Madrid portfolio founders noticed the shift immediately.",
  },
  {
    name: "Nadia Kouri",
    role: "Clinical Researcher",
    city: "Toronto",
    track: "French TEF Track",
    quote:
      "The post-session WhatsApp voice notes and trap corrections turned my commute into effortless daily reinforcement.",
  },
];

export const EDITORIAL_BRIEFINGS: EditorialBriefing[] = [
  {
    slug: "why-live-speaking-beats-streaks",
    category: "Methodology",
    date: "Apr 2026",
    readTime: "4 min read",
    title: "Why Sixty Live Minutes Beat Ninety Days of App Streaks",
    excerpt:
      "Tap-to-match apps train passive recognition. Real conversational fluency requires rapid retrieval under live social timing.",
    takeaways: [
      "Spoken recall builds distinct neural pathways from silent multiple-choice recognition.",
      "Immediate gentle correction helps fix pronunciation and preposition habits early.",
      "A single structured 60-minute dialogue yields over 3,000 targeted spoken words.",
    ],
    featured: true,
  },
  {
    slug: "tef-canada-oral-precision",
    category: "Exam Prep",
    date: "Apr 2026",
    readTime: "3 min read",
    title: "Inside TEF Section B: Persuading an Examiner in Four Minutes",
    excerpt:
      "How structured transitional phrases and calm pacing unlock CLB 7+ scores without memorizing robotic scripts.",
    takeaways: [
      "Open with a crisp stance and two clear concessions before defending your angle.",
      "Anchor every objection response in a real-world concrete consequence.",
    ],
  },
  {
    slug: "german-case-reflexes",
    category: "Grammar Craft",
    date: "Mar 2026",
    readTime: "5 min read",
    title: "Turning German Akkusativ & Dativ into Spoken Reflexes",
    excerpt:
      "Stop reciting declension charts in your head—learn the prepositional rhythm native speakers rely on.",
    takeaways: [
      "Group prepositions by movement vs. static location in live Q&A drills.",
      "Shadow full noun phrases rather than isolated dictionary words.",
    ],
  },
  {
    slug: "executive-pausing-english",
    category: "Executive Voice",
    date: "Mar 2026",
    readTime: "3 min read",
    title: "Trade Filler Words for Measured Authority in Boardrooms",
    excerpt:
      "A 300-millisecond pause projects clarity and control—especially when presenting across international teams.",
    takeaways: [
      "Replace 'um' and 'kind of' with silent breath resets at clause boundaries.",
      "End declarative sentences on a decisive downward inflection.",
    ],
  },
];

export const HOME_FAQS: FAQItem[] = [
  {
    id: "trial",
    category: "booking",
    question: "How does the complimentary 30-minute trial work?",
    answer:
      "Pick an open time slot, enter your learning goal, and your private Google Meet room is issued right away—no payment card needed. You'll spend 30 minutes speaking with a vetted tutor and leave with a clear 12-week plan.",
  },
  {
    id: "subscriptions",
    category: "payments",
    question: "Am I locked into a recurring monthly subscription?",
    answer:
      "Never. Book single sessions whenever you want, or pick up a 4-Session Pack to save 10% with no auto-renewals or hidden commitments.",
  },
  {
    id: "software",
    category: "sessions",
    question: "Do I have to download special classroom software?",
    answer:
      "No downloads required. Every 1-on-1 class runs inside a private Google Meet room synced to your Cubicle dashboard, paired with post-lesson notes on WhatsApp.",
  },
  {
    id: "reschedule",
    category: "policy",
    question: "What happens if my workday runs late and I need to move a class?",
    answer:
      "You can shift any paid session free of charge up to 24 hours before start time directly from your student dashboard—your Meet link updates automatically.",
  },
  {
    id: "languages",
    category: "sessions",
    question: "Which proficiency levels and exams do Cubicle tutors cover?",
    answer:
      "From absolute A1 foundations to C1 executive refinement across Spanish (DELE), French (TEF & Express Entry), German (Goethe-Zertifikat), and Business English.",
  },
];

export const EXTENDED_FAQS: FAQItem[] = [
  ...HOME_FAQS,
  {
    id: "tutor-matching",
    category: "booking",
    question: "Can I stay with the same coach across every session?",
    answer:
      "Yes. After your free trial, you keep a dedicated tutor who tracks your pronunciation patterns, recurring idioms, and CEFR progress week to week—or switch tracks any time from your dashboard.",
  },
  {
    id: "whatsapp-recaps",
    category: "sessions",
    question: "What comes inside my post-session WhatsApp coaching recap?",
    answer:
      "Within an hour of finishing class, your tutor sends a concise summary of exact phrase upgrades from your conversation, pronunciation notes, and one focused 3-minute speaking prompt to keep momentum high.",
  },
  {
    id: "payment-methods",
    category: "payments",
    question: "Which payment methods and currencies are supported?",
    answer:
      "All paid sessions and 4-session packs settle securely via Paystack with local Naira cards, bank transfers, and international Visa or Mastercard—with an instant digital receipt sent to your inbox.",
  },
  {
    id: "tutor-guarantee",
    category: "policy",
    question: "What happens if my instructor ever needs to reschedule?",
    answer:
      "In the rare case an instructor must move a session, you receive immediate priority rebooking or a full credit back to your account plus a complimentary bonus credit for the inconvenience.",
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
    label: "Speaking Warm-Up",
    headline: "Drop English translation habits in the first eight minutes.",
    studentTalkPercent: 62,
    promptLine: "“Tell me about the most unexpected moment from your week so far.”",
    coachNote: "Warms up pronunciation and natural phrasing before diving into tougher topics.",
    waveform: [28, 46, 62, 42, 74, 52, 38, 66, 48, 34, 58, 44],
  },
  {
    id: "dialogue",
    index: "02",
    startMinute: 8,
    endMinute: 34,
    label: "Core Live Dialogue",
    headline: "Sustained unscripted speaking anchored to your real goal.",
    studentTalkPercent: 76,
    promptLine: "“Walk me through your counter-proposal as if we’re in Tuesday’s review.”",
    coachNote: "Real-time note capture in the side margin without interrupting your flow.",
    waveform: [52, 86, 68, 94, 78, 60, 88, 96, 72, 84, 64, 76],
  },
  {
    id: "recast",
    index: "03",
    startMinute: 34,
    endMinute: 50,
    label: "Live Corrections",
    headline: "Upgrade phrasing, tense reflex, and pronunciation on the spot.",
    studentTalkPercent: 68,
    promptLine: "“Swap ‘yo sabo’ for ‘yo sé’—now re-deliver that closing argument.”",
    coachNote: "Immediate shadow repetition locks corrected phrasing into muscle memory.",
    waveform: [42, 72, 92, 54, 84, 96, 48, 76, 88, 52, 70, 62],
  },
  {
    id: "pressure",
    index: "04",
    startMinute: 50,
    endMinute: 57,
    label: "Live Pressure Sprint",
    headline: "Respond calmly under natural conversational or exam timing.",
    studentTalkPercent: 82,
    promptLine: "“Two-minute TEF / DELE objection round—defend your stance cleanly.”",
    coachNote: "Trains poise under unexpected follow-ups so real rooms feel effortless.",
    waveform: [68, 92, 84, 98, 90, 78, 96, 88, 94, 82, 86, 74],
  },
  {
    id: "recap",
    index: "05",
    startMinute: 57,
    endMinute: 60,
    label: "WhatsApp Briefing",
    headline: "Leave with phrase upgrades and one 3-minute voice prompt.",
    studentTalkPercent: 54,
    promptLine: "“Recap sent: 6 upgraded expressions + Thursday’s 3-minute audio drill.”",
    coachNote: "Delivered to WhatsApp within 60 minutes so gains compound all week.",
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
        label: "Active Speaking Time per 60m Class",
        cubicleDisplay: "44 min",
        competitorDisplay: "6 min",
        cubicleFill: 92,
        competitorFill: 16,
        takeaway: "100% private floor vs. sharing a room with 12–18 classmates.",
      },
      {
        id: "correction-speed",
        label: "Pronunciation & Phrasing Feedback",
        cubicleDisplay: "Live · 1-on-1",
        competitorDisplay: "Rare / Group",
        cubicleFill: 96,
        competitorFill: 26,
        takeaway: "Every idiom, grammar point, and pronunciation fix tailored directly to you.",
      },
      {
        id: "schedule-flex",
        label: "Schedule & Reschedule Freedom",
        cubicleDisplay: "24h Free Shift",
        competitorDisplay: "Fixed Cohort",
        cubicleFill: 94,
        competitorFill: 20,
        takeaway: "Move sessions around client calls without losing paid classes.",
      },
      {
        id: "commitment",
        label: "Upfront Lock-In",
        cubicleDisplay: "Pay Per Session",
        competitorDisplay: "12-Week Term",
        cubicleFill: 95,
        competitorFill: 22,
        takeaway: "Book one lesson or save 10% on a 4-session pack—no hidden lock-in.",
      },
    ];
  }

  return [
    {
      id: "speaking-time",
      label: "Real Spoken Dialogue per Hour",
      cubicleDisplay: "44 min",
      competitorDisplay: "0–3 min",
      cubicleFill: 92,
      competitorFill: 8,
      takeaway: "Live human conversation vs. silent multiple-choice tap streaks.",
    },
    {
      id: "correction-speed",
      label: "Nuance & Cultural Context",
      cubicleDisplay: "Native Coach",
      competitorDisplay: "Static Script",
      cubicleFill: 96,
      competitorFill: 18,
      takeaway: "Coaches catch false friends and tone shifts automated apps miss.",
    },
    {
      id: "exam-readiness",
      label: "Exam & Boardroom Simulation",
      cubicleDisplay: "DELE / TEF / B2",
      competitorDisplay: "Generic Drills",
      cubicleFill: 94,
      competitorFill: 14,
      takeaway: "Timed oral mock rounds modeled on real examiners and stakeholders.",
    },
    {
      id: "billing",
      label: "Billing Transparency",
      cubicleDisplay: "No Auto-Renew",
      competitorDisplay: "Annual Auto-Bill",
      cubicleFill: 95,
      competitorFill: 24,
      takeaway: "Never get charged for an abandoned subscription you forgot to cancel.",
    },
  ];
}

