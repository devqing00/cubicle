import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "@/components/ui/CubicleIcons";
import { AuthStudioShowcase } from "@/components/studio/AuthStudioShowcase";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-[#171717] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Interactive Architectural Studio Showcase (Desktop) */}
      <AuthStudioShowcase />

      {/* Right Clean Auth Canvas */}
      <div className="lg:col-span-7 flex flex-col justify-between min-h-screen relative overflow-hidden bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 fizens-grid-bg"
        />
        <header className="w-full max-w-2xl mx-auto px-6 py-6 flex items-center justify-between relative z-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 lg:hidden"
            aria-label="Return to Cubicle home"
          >
            <Image
              src="/images/cubicle-logo.png"
              alt="Cubicle"
              width={26}
              height={26}
              unoptimized
              style={{ width: "26px", height: "26px" }}
              className="object-contain block"
            />
            <span className="font-heading text-lg leading-none font-semibold tracking-[-0.02em] text-[#171717]">
              Cubicle
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#52525b] hover:text-[#0040c1] transition-colors px-4 py-2 rounded-full bg-white border border-[#e5ecf8] shadow-[0_4px_14px_rgba(0,64,193,0.05)] ml-auto"
            aria-label="Back to home page"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center px-6 py-6 relative z-10 w-full">
          <div className="w-full max-w-[440px] mx-auto">{children}</div>
        </main>

        <footer className="w-full max-w-2xl mx-auto px-6 py-6 text-center text-xs text-[#71717a] relative z-20">
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/privacy"
              className="hover:text-[#0040c1] transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href="/terms"
              className="hover:text-[#0040c1] transition-colors"
            >
              Terms of Service
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href="/contact"
              className="hover:text-[#0040c1] transition-colors"
            >
              Contact
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
