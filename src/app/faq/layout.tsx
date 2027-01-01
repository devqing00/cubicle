import React from "react";
import { buildPageMetadata } from "@/lib/seo";
import { FaqStructuredData } from "@/components/seo/JsonLd";
import { EXTENDED_FAQS } from "@/lib/marketing-data";

export const metadata = buildPageMetadata({
  title: "FAQ",
  description:
    "Answers about Cubicle's free 30-minute trial, Paystack payments, Google Meet lessons, WhatsApp recaps, and 24-hour free rescheduling.",
  path: "/faq",
  keywords: ["Cubicle FAQ", "language tutoring questions", "free trial language lesson"],
});

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FaqStructuredData items={EXTENDED_FAQS} />
      {children}
    </>
  );
}
