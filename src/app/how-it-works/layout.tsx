import React from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "How It Works",
  description:
    "Book a time, join on Google Meet, speak for 70%+ of the lesson, and receive WhatsApp recap notes within an hour.",
  path: "/how-it-works",
  keywords: ["how online language lessons work", "Google Meet tutor", "WhatsApp lesson recaps"],
});

export default function HowItWorksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
