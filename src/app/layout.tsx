import type { Metadata } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { Toaster } from "sonner";
import TactileProvider from "@/components/providers/TactileProvider";

const freigeist = localFont({
  src: [
    { path: "../../public/fonts/Freigeist-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/Freigeist-RegularItalic.woff2", weight: "400", style: "italic" },
    { path: "../../public/fonts/Freigeist-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/Freigeist-Bold.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/Freigeist-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-freigeist",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cubicle — 1-on-1 Language Coaching Built for Real Conversations",
  description:
    "Book private 1-on-1 Spanish, French, German, and Executive English lessons on Google Meet. No subscriptions, instant room links, and direct WhatsApp coaching.",
  openGraph: {
    title: "Cubicle — 1-on-1 Language Coaching Built for Real Conversations",
    description:
      "Private 1-on-1 language sessions tailored to your career, exams, and travel goals—with flexible scheduling and no lock-in.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${freigeist.variable} ${jakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-[#0040C1] selection:text-white">
        <TactileProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
          <Toaster position="top-center" richColors />
        </TactileProvider>
      </body>
    </html>
  );
}
