import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://cubicle.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Cubicle";
export const SITE_TITLE = "Cubicle — 1-on-1 Language Lessons on Google Meet";
export const SITE_DESCRIPTION =
  "Book private 1-on-1 Spanish (DELE), French (TEF Canada), German (Goethe), and Business English lessons on Google Meet. Free 30-minute trial, pay per lesson, no subscriptions, and WhatsApp recaps after every class.";

export const DEFAULT_KEYWORDS = [
  "1-on-1 language lessons",
  "private language tutor online",
  "Spanish DELE tutor",
  "French TEF Canada prep",
  "Express Entry French tutor",
  "German Goethe B1 B2 tutor",
  "Business English coaching",
  "Google Meet language lessons",
  "pay per lesson language tutor",
  "Cubicle language coaching",
  "online language tutor Lagos",
  "conversational language lessons",
];

interface PageMetaOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
}: PageMetaOptions): Metadata {
  const canonicalUrl = `${SITE_URL}${path === "/" ? "" : path}`;

  return {
    title,
    description,
    keywords: keywords ? [...keywords, ...DEFAULT_KEYWORDS.slice(0, 5)] : DEFAULT_KEYWORDS,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: `${SITE_URL}/opengraph-image.png`,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — 1-on-1 Language Lessons on Google Meet`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [`${SITE_URL}/opengraph-image.png`],
    },
  };
}
