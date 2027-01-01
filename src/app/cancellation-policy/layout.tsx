import React from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Cancellation & Rescheduling Policy",
  description:
    "Free rescheduling up to 24 hours before any paid Cubicle lesson, trial eligibility rules, and tutor cancellation guarantee.",
  path: "/cancellation-policy",
});

export default function CancellationPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
