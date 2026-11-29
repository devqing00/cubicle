"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { RollingText, ScrollProgressBar } from "@/components/motion/FizensPrimitives";

export default function Navbar() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "How It Works", href: "/how-it-works" },
    { name: "Pricing", href: "/pricing" },
    { name: "FAQ", href: "/faq" },
  ];

  return (
    <>
      <ScrollProgressBar />

      {/* Top-level non-isolated mix-blend-difference brand layer:
          Pure white mark + Cubicle text invert negatively against ANY background behind the transparent navbar
          (crisp dark ink over white canvas, luminous high-contrast light over cobalt & midnight sections). */}
      <div className="fixed top-0 left-0 right-0 z-[55] py-4 pointer-events-none mix-blend-difference">
        <div className="max-w-[1260px] mx-auto px-6 flex items-center justify-between">
          <Link
            href="/"
            className="pointer-events-auto inline-flex items-center gap-2.5 h-10 group shrink-0 whitespace-nowrap"
          >
            <Image
              src="/images/cubicle_logo_white.png"
              alt="Cubicle Logo"
              width={23}
              height={24}
              style={{ width: "23px", height: "24px" }}
              className="object-contain transition-transform duration-300 group-hover:scale-105"
              priority
            />
            <span className="font-heading font-bold text-lg tracking-tight text-white">
              Cubicle
            </span>
          </Link>
        </div>
      </div>

      {/* Completely transparent floating header shell (no background strip on scroll) */}
      <header className="fixed top-0 left-0 right-0 z-50 py-4 bg-transparent pointer-events-none">
        <div className="max-w-[1260px] mx-auto px-6 flex items-center justify-between gap-6">
          {/* Spacer reserving left brand lockup footprint */}
          <div className="w-[120px] h-10 shrink-0" aria-hidden="true" />

          {/* Centered floating frosted pill navigation bar */}
          <nav
            className="pointer-events-auto hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-white/82 backdrop-blur-xl border border-[#e5ecf8] shadow-[0_8px_28px_rgba(0,40,140,0.08)]"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group relative px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-[#eff4ff] text-[#0040c1]"
                      : "text-[#3f3f46] hover:text-[#0040c1]"
                  }`}
                >
                  <RollingText text={item.name} />
                </Link>
              );
            })}
            {!loading && !user && (
              <Link
                href="/login"
                className={`group relative px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pathname === "/login"
                    ? "bg-[#eff4ff] text-[#0040c1]"
                    : "text-[#3f3f46] hover:text-[#0040c1]"
                }`}
              >
                <RollingText text="Log In" />
              </Link>
            )}
          </nav>

          {/* Right cobalt rounded-full primary CTA */}
          <div className="pointer-events-auto hidden lg:flex items-center shrink-0">
            {!loading && user ? (
              <Link
                href="/dashboard"
                className="group inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#0040c1] hover:bg-[#003399] text-white text-sm font-medium transition-all hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(0,64,193,0.28)] whitespace-nowrap shrink-0"
              >
                <RollingText text="Dashboard" />
              </Link>
            ) : (
              <Link
                href="/signup?redirect=/dashboard/book"
                className="group inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#0040c1] hover:bg-[#003399] text-white text-sm font-medium transition-all hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(0,64,193,0.28)] whitespace-nowrap shrink-0"
              >
                <RollingText text="Free Trial" />
              </Link>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <div className="pointer-events-auto lg:hidden flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              className="p-2.5 rounded-full bg-white/88 backdrop-blur-md border border-[#e5ecf8] text-[#171717] hover:bg-[#eff4ff] hover:text-[#0040c1] transition-colors cursor-pointer shadow-sm"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-40 bg-white/98 backdrop-blur-2xl flex flex-col items-center justify-center px-6 transition-all duration-200 lg:hidden ${
          menuOpen
            ? "opacity-100 pointer-events-auto translate-y-0"
            : "opacity-0 pointer-events-none -translate-y-3"
        }`}
        aria-hidden={!menuOpen}
      >
        <nav className="flex flex-col items-center gap-6 w-full max-w-xs text-center">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="font-heading text-2xl font-medium text-[#171717] hover:text-[#0040c1] transition-colors py-1 whitespace-nowrap"
            >
              {item.name}
            </Link>
          ))}

          <div className="w-full pt-4 border-t border-[#e5e7eb] flex flex-col gap-3">
            {!loading && user ? (
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="w-full py-3.5 rounded-full bg-[#0040c1] text-white text-sm font-medium text-center"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/signup?redirect=/dashboard/book"
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-3.5 rounded-full bg-[#0040c1] text-white text-sm font-medium text-center"
                >
                  Start Free Trial
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-3.5 rounded-full bg-[#eff4ff] text-[#0040c1] text-sm font-medium text-center"
                >
                  Log In
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
