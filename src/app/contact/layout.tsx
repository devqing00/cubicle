import React from "react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Get in touch with Cubicle about free trials, DELE/TEF/Goethe exam prep, team coaching, or scheduling via email or WhatsApp.",
  path: "/contact",
  keywords: ["contact Cubicle", "language tutoring support"],
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
