import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { Toaster } from "sonner";
import TactileProvider from "@/components/providers/TactileProvider";
import FizensLoader from "@/components/motion/FizensLoader";
import { GlobalStructuredData } from "@/components/seo/JsonLd";
import {
  DEFAULT_KEYWORDS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/seo";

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

export const viewport: Viewport = {
  themeColor: "#0040c1",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Education",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image.png"],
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
      <body className="antialiased selection:bg-[#0040c1] selection:text-white">
        <GlobalStructuredData />
        <FizensLoader />
        <TactileProvider>
          <AuthProvider>{children}</AuthProvider>
          <Toaster position="top-center" richColors />
        </TactileProvider>
      </body>
    </html>
  );
}
