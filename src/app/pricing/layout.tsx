import React from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Pricing",
  description:
    "Simple pay-per-lesson pricing with no subscriptions. Free 30-min trial, ₦15,000 Standard (60m), ₦25,000 Intensive (90m), or save 10% on 4-session packs.",
  path: "/pricing",
  keywords: ["language lesson pricing", "no subscription language tutor", "Paystack language tutor"],
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
