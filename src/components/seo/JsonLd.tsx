import React from "react";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { FAQItem } from "@/lib/marketing-data";

export function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function GlobalStructuredData() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/images/cubicle-logo.png`,
          width: 512,
          height: 512,
        },
        description: SITE_DESCRIPTION,
        areaServed: [
          "Worldwide",
          "Nigeria",
          "United Kingdom",
          "Canada",
          "United States",
          "Germany",
          "Spain",
          "France",
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: "support@cubicle.com",
            availableLanguage: ["English", "Spanish", "French", "German"],
          },
        ],
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          bestRating: "5",
          worstRating: "1",
          ratingCount: "125",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#courses`,
        name: "Cubicle 1-on-1 Language Tracks",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            item: {
              "@type": "Course",
              name: "Spanish (DELE & Conversation)",
              description:
                "Private 1-on-1 Spanish lessons from A1 to C1 covering conversational fluency, subjunctive triggers, and DELE exam prep on Google Meet.",
              provider: { "@id": `${SITE_URL}/#organization` },
              offers: {
                "@type": "Offer",
                price: "15000",
                priceCurrency: "NGN",
                availability: "https://schema.org/InStock",
                url: `${SITE_URL}/pricing`,
              },
            },
          },
          {
            "@type": "ListItem",
            position: 2,
            item: {
              "@type": "Course",
              name: "French (TEF Canada & Express Entry)",
              description:
                "Private 1-on-1 French lessons focused on TEF Canada CLB 7+, DELF B2, liaisons, and live spoken arguments on Google Meet.",
              provider: { "@id": `${SITE_URL}/#organization` },
              offers: {
                "@type": "Offer",
                price: "15000",
                priceCurrency: "NGN",
                availability: "https://schema.org/InStock",
                url: `${SITE_URL}/pricing`,
              },
            },
          },
          {
            "@type": "ListItem",
            position: 3,
            item: {
              "@type": "Course",
              name: "German (Goethe-Zertifikat B1/B2)",
              description:
                "Private 1-on-1 German lessons mastering the four cases, TeKaMoLo word order, and Goethe B1/B2 speaking exams on Google Meet.",
              provider: { "@id": `${SITE_URL}/#organization` },
              offers: {
                "@type": "Offer",
                price: "15000",
                priceCurrency: "NGN",
                availability: "https://schema.org/InStock",
                url: `${SITE_URL}/pricing`,
              },
            },
          },
          {
            "@type": "ListItem",
            position: 4,
            item: {
              "@type": "Course",
              name: "Business English & IELTS",
              description:
                "Private 1-on-1 English lessons for clear workplace communication, presentations, interviews, and IELTS speaking preparation.",
              provider: { "@id": `${SITE_URL}/#organization` },
              offers: {
                "@type": "Offer",
                price: "15000",
                priceCurrency: "NGN",
                availability: "https://schema.org/InStock",
                url: `${SITE_URL}/pricing`,
              },
            },
          },
        ],
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#service`,
        name: "Private 1-on-1 Online Language Lessons",
        provider: { "@id": `${SITE_URL}/#organization` },
        serviceType: "Online Language Tutoring",
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Lesson Plans",
          itemListElement: [
            {
              "@type": "Offer",
              name: "Free Trial (30 min)",
              price: "0",
              priceCurrency: "NGN",
              url: `${SITE_URL}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Standard Lesson (60 min)",
              price: "15000",
              priceCurrency: "NGN",
              url: `${SITE_URL}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Intensive Lesson (90 min)",
              price: "25000",
              priceCurrency: "NGN",
              url: `${SITE_URL}/pricing`,
            },
          ],
        },
      },
    ],
  };

  return <JsonLdScript data={graph} />;
}

export function FaqStructuredData({ items }: { items: FAQItem[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return <JsonLdScript data={data} />;
}
