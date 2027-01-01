import React from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About",
  description:
    "Why Cubicle replaces passive language app streaks with live 1-on-1 speaking lessons on Google Meet, taught by vetted tutors.",
  path: "/about",
  keywords: ["about Cubicle", "live 1-on-1 language coaching", "vetted language tutors"],
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
