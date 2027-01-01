"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "@/components/ui/CubicleIcons";
import { useAuth } from "@/lib/AuthContext";
import { RollingText, ScrollProgressBar } from "@/components/motion/FizensPrimitives";

export default function Navbar() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hiddenNearBottom, setHiddenNearBottom] = useState(false);

  useEffect(() => {
    const checkNearBottom = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 160) {
        setHiddenNearBottom(false);
        return;
      }

      const remaining = scrollable - window.scrollY;
      const footer = document.querySelector("footer");
      const footerNearTop = footer ? footer.getBoundingClientRect().top <= 140 : false;
      setHiddenNearBottom(footerNearTop || remaining <= 220);
    };

    checkNearBottom();
    window.addEventListener("scroll", checkNearBottom, { passive: true });
    window.addEventListener("resize", checkNearBottom, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkNearBottom);
      window.removeEventListener("resize", checkNearBottom);
    };
  }, [pathname]);

  const isHidden = hiddenNearBottom && !menuOpen;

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

      {/* Unified frosted glass pill rail (eliminates mix-blend color clash & duplicate occluded links) */}
      <header
        aria-hidden={isHidden}
        className={`fixed top-0 left-0 right-0 z-50 pt-3.5 sm:pt-4 px-4 sm:px-6 bg-transparent pointer-events-none transition-all duration-300 ease-out ${
          isHidden ? "opacity-0 -translate-y-4 [&_*]:pointer-events-none" : "opacity-100 translate-y-0"
        }`}
      >
        <div className="pointer-events-auto max-w-[1160px] mx-auto h-[58px] px-3 sm:px-4 rounded-full cubicle-surface-glass backdrop-blur-xl flex items-center justify-between gap-4">
          {/* Brand Logo + Crisp Wordmark */}
          <Link
            href="/"
            aria-label="Cubicle Home"
            className="inline-flex items-center gap-2.5 pl-1.5 pr-2 py-1 shrink-0 group whitespace-nowrap"
          >
            <Image
              src="/images/cubicle-logo.png"
              alt=""
              width={26}
              height={26}
              unoptimized
              style={{ width: "26px", height: "26px" }}
              className="object-contain block transition-transform duration-300 group-hover:scale-105"
              priority
            />
            <span className="font-heading font-bold text-[17px] leading-none tracking-[-0.02em] text-[#0b1224]">
              Cubicle
            </span>
          </Link>

          {/* Centered Desktop Links */}
          <nav
            className="hidden lg:flex items-center gap-0.5"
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
                  className={`group relative px-3.5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? "cubicle-pill-ice"
                      : "text-[#374151] hover:text-[#0038d6]"
                  }`}
                >
                  <RollingText text={item.name} />
                </Link>
              );
            })}
            {!loading && !user && (
              <Link
                href="/login"
                className={`group relative px-3.5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  pathname === "/login"
                    ? "cubicle-pill-ice"
                    : "text-[#374151] hover:text-[#0038d6]"
                }`}
              >
                <RollingText text="Log In" />
              </Link>
            )}
          </nav>

          {/* Right Cobalt Primary CTA */}
          <div className="hidden lg:flex items-center shrink-0">
            {!loading && user ? (
              <Link
                href="/dashboard"
                className="group cubicle-btn-primary inline-flex items-center justify-center px-5 py-2 rounded-full text-sm font-medium transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <RollingText text="Dashboard" />
              </Link>
            ) : (
              <Link
                href="/signup?redirect=/dashboard/book"
                className="group cubicle-btn-primary inline-flex items-center justify-center px-5 py-2 rounded-full text-sm font-medium transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <RollingText text="Free Trial" />
              </Link>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <div className="lg:hidden flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              className="w-10 h-10 rounded-full cubicle-btn-glass text-[#0b1224] flex items-center justify-center transition-colors cursor-pointer"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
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
                className="w-full py-3.5 rounded-full cubicle-btn-primary text-sm font-medium text-center"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/signup?redirect=/dashboard/book"
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-3.5 rounded-full cubicle-btn-primary text-sm font-medium text-center"
                >
                  Free Trial
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-3.5 rounded-full cubicle-btn-glass text-sm font-medium text-center"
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
