"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Users,
  Video,
  X,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { auth } from "@/lib/firebase";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import NotificationBell from "@/components/ui/NotificationBell";
import Logo from "@/components/ui/Logo";
import {
  DEMO_STUDENT_USER,
  DEMO_TUTOR_USER,
} from "@/lib/dashboard-analytics";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROUTE_LABELS: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/book": "Book Session",
  "/dashboard/schedule": "Schedule",
  "/dashboard/chat": "Messages",
  "/dashboard/resources": "Resources",
  "/dashboard/history": "Lesson History",
  "/dashboard/equipment": "Equipment Check",
  "/dashboard/students": "Students",
  "/dashboard/availability": "Availability",
  "/dashboard/settings": "Settings",
};

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, userData } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const previewParam = searchParams.get("preview");
  const isPreviewMode =
    !userData && (previewParam === "student" || previewParam === "tutor");

  const effectiveUser =
    userData ??
    (previewParam === "tutor"
      ? DEMO_TUTOR_USER
      : previewParam === "student"
        ? DEMO_STUDENT_USER
        : null);

  const isTutor = effectiveUser?.role === "tutor";

  // Role-based route protection (real authenticated sessions)
  useEffect(() => {
    if (!userData) return;

    const tutorOnlyRoutes = ["/dashboard/students", "/dashboard/availability"];
    const studentOnlyRoutes = [
      "/dashboard/book",
      "/dashboard/equipment",
      "/dashboard/history",
    ];

    if (
      userData.role === "tutor" &&
      studentOnlyRoutes.some((route) => pathname.startsWith(route))
    ) {
      toast.error(
        "Access restricted: Booking & student features are reserved for student accounts."
      );
      router.replace("/dashboard");
    } else if (
      userData.role !== "tutor" &&
      tutorOnlyRoutes.some((route) => pathname.startsWith(route))
    ) {
      toast.error(
        "Access restricted: Instructor management controls are reserved for tutors."
      );
      router.replace("/dashboard");
    }
  }, [userData, pathname, router]);

  // Auto-collapse sidebar on tablet screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      if (auth) {
        await signOut(auth);
      }
      toast.success("Successfully signed out.");
      setShowSignOutModal(false);
      router.push("/login");
    } catch {
      toast.error("Failed to sign out.");
    } finally {
      setSigningOut(false);
    }
  };

  const navItems: NavItem[] = isTutor
    ? [
        { name: "Overview", href: "/dashboard", icon: LayoutGrid },
        { name: "Students", href: "/dashboard/students", icon: Users },
        { name: "Schedule", href: "/dashboard/schedule", icon: Calendar },
        { name: "Messages", href: "/dashboard/chat", icon: MessageSquare },
        { name: "Resources", href: "/dashboard/resources", icon: BookOpen },
        { name: "Availability", href: "/dashboard/availability", icon: Clock },
        { name: "Settings", href: "/dashboard/settings", icon: Settings },
      ]
    : [
        { name: "Overview", href: "/dashboard", icon: LayoutGrid },
        { name: "Book Session", href: "/dashboard/book", icon: Calendar },
        { name: "My Schedule", href: "/dashboard/schedule", icon: Clock },
        { name: "Messages", href: "/dashboard/chat", icon: MessageSquare },
        { name: "Resources", href: "/dashboard/resources", icon: BookOpen },
        { name: "Lesson History", href: "/dashboard/history", icon: History },
        { name: "Equipment", href: "/dashboard/equipment", icon: Video },
        { name: "Settings", href: "/dashboard/settings", icon: Settings },
      ];

  const dockItems: NavItem[] = isTutor
    ? [
        { name: "Overview", href: "/dashboard", icon: LayoutGrid },
        { name: "Students", href: "/dashboard/students", icon: Users },
        { name: "Schedule", href: "/dashboard/schedule", icon: Calendar },
        { name: "Chat", href: "/dashboard/chat", icon: MessageSquare },
        { name: "Settings", href: "/dashboard/settings", icon: Settings },
      ]
    : [
        { name: "Overview", href: "/dashboard", icon: LayoutGrid },
        { name: "Book", href: "/dashboard/book", icon: Calendar },
        { name: "Schedule", href: "/dashboard/schedule", icon: Clock },
        { name: "Chat", href: "/dashboard/chat", icon: MessageSquare },
        { name: "Settings", href: "/dashboard/settings", icon: Settings },
      ];

  const currentSectionLabel =
    ROUTE_LABELS[pathname] ||
    pathname
      .replace("/dashboard/", "")
      .replace(/^\w/, (c) => c.toUpperCase()) ||
    "Overview";

  const displayName =
    effectiveUser?.displayName ||
    effectiveUser?.fullName ||
    user?.displayName ||
    (isTutor ? "Instructor" : "Student");

  const withPreviewHref = (href: string) =>
    isPreviewMode && previewParam ? `${href}?preview=${previewParam}` : href;

  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f6f9ff] font-body text-[#060f26] flex relative">
      {/* Tablet Sidebar Backdrop */}
      {!collapsed && (
        <div
          onClick={() => setCollapsed(true)}
          className="hidden md:block lg:hidden fixed inset-0 bg-[#060f26]/45 backdrop-blur-xs z-30"
          aria-hidden="true"
        />
      )}

      {/* Architectural Midnight-Cobalt Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col justify-between bg-[#060f26] text-white h-screen shrink-0 z-40 transition-all duration-300 border-r border-white/10 relative overflow-hidden ${
          collapsed
            ? "w-[76px] sticky top-0"
            : "w-[252px] fixed lg:sticky top-0 left-0 shadow-2xl lg:shadow-none"
        }`}
      >
        {/* Subtle ambient blueprint sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 w-56 h-56 rounded-full bg-[#2970ff]/18 blur-3xl"
        />

        <div className="flex flex-col flex-1 min-h-0 relative z-10">
          {/* Brand Rail Header */}
          <div className="h-[64px] shrink-0 px-4 flex items-center justify-between border-b border-white/10">
            {collapsed ? (
              <div className="w-full flex items-center justify-center relative group">
                <div className="group-hover:opacity-0 transition-opacity">
                  <Logo variant="white" size={22} showText={false} href="/dashboard" />
                </div>
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  className="absolute inset-0 m-auto w-9 h-9 rounded-xl bg-white/10 text-white hover:bg-[#2970ff] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  title="Expand sidebar"
                  aria-label="Expand sidebar"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Logo variant="white" size={22} showText={true} href="/dashboard" />
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Section Label */}
          {!collapsed && (
            <div className="px-5 pt-5 pb-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
                {isTutor ? "Instructor Console" : "Student Studio"}
              </span>
            </div>
          )}

          {/* Navigation Rail */}
          <nav
            aria-label="Dashboard navigation"
            className="px-3 py-2 space-y-1 flex-1 overflow-y-auto"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={withPreviewHref(item.href)}
                  title={item.name}
                  className={`relative flex items-center ${
                    collapsed ? "justify-center px-0" : "px-3.5"
                  } py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "text-white/60 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-sidebar-active"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#0040c1] border border-[#4f8bff]/40"
                    />
                  )}
                  <Icon
                    className={`w-[17px] h-[17px] relative z-10 shrink-0 ${
                      active ? "text-white" : "text-white/55"
                    }`}
                  />
                  {!collapsed && (
                    <span className="ml-3 relative z-10 truncate">
                      {item.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Profile & Sign Out Footer */}
        <div className="p-3 border-t border-white/10 space-y-1.5 shrink-0 relative z-10">
          {!collapsed && (
            <Link
              href={withPreviewHref("/dashboard/settings")}
              className="flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-white/[0.06] transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-[#2970ff] text-white font-heading font-bold text-xs flex items-center justify-center shrink-0">
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <p className="font-heading text-xs font-bold text-white truncate">
                  {displayName}
                </p>
                <p className="font-mono text-[10px] text-[#7ab2ff] uppercase tracking-wider truncate">
                  {isTutor ? "Lead Tutor" : effectiveUser?.level ? `CEFR ${effectiveUser.level}` : "Student"}
                </p>
              </div>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setShowSignOutModal(true)}
            className={`w-full flex items-center ${
              collapsed ? "justify-center px-0" : "px-3.5"
            } py-2.5 rounded-xl text-xs font-semibold text-white/60 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer`}
            title="Sign Out"
            aria-label="Sign out of account"
          >
            <LogOut className="w-[17px] h-[17px] shrink-0" />
            {!collapsed && <span className="ml-3">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Clean 3-Zone Desktop Top Bar */}
        <header className="hidden md:flex h-[64px] bg-white/90 backdrop-blur-md border-b border-[#e3ecfb] px-8 items-center justify-between sticky top-0 z-20">
          {/* Left: Breadcrumb Trail */}
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span className="font-mono uppercase tracking-[0.12em] text-[#64748b] text-[11px] whitespace-nowrap">
              {isTutor ? "Instructor Portal" : "Student Studio"}
            </span>
            <span className="text-[#c4d3ee]">/</span>
            <span className="font-heading font-bold text-[#060f26] truncate">
              {currentSectionLabel}
            </span>
          </div>

          {/* Right: Actions & Account */}
          <div className="flex items-center gap-3 shrink-0">
            {isPreviewMode && (
              <div
                className="inline-flex items-center rounded-full border border-[#dce6f8] bg-[#f4f8ff] p-0.5 mr-1"
                aria-label="Preview workspace switcher"
              >
                <Link
                  href="/dashboard?preview=student"
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    !isTutor
                      ? "bg-[#060f26] text-white"
                      : "text-[#52607a] hover:text-[#060f26]"
                  }`}
                >
                  Student View
                </Link>
                <Link
                  href="/dashboard?preview=tutor"
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    isTutor
                      ? "bg-[#060f26] text-white"
                      : "text-[#52607a] hover:text-[#060f26]"
                  }`}
                >
                  Tutor View
                </Link>
              </div>
            )}

            <NotificationBell />
            <div className="h-5 w-px bg-[#e3ecfb]" />
            <Link
              href={withPreviewHref("/dashboard/settings")}
              className="flex items-center gap-2.5 rounded-full pr-2 hover:opacity-85 transition-opacity whitespace-nowrap"
              title="Profile Settings"
            >
              <div className="w-8 h-8 rounded-full bg-[#060f26] text-white font-heading font-bold text-xs flex items-center justify-center">
                {avatarInitial}
              </div>
              <span className="text-xs font-semibold text-[#060f26]">
                {displayName}
              </span>
            </Link>
          </div>
        </header>

        {/* Compact Mobile Top Bar */}
        <header className="md:hidden fixed top-0 left-0 right-0 z-40 h-[56px] bg-white/95 backdrop-blur-md border-b border-[#e3ecfb] px-4 flex items-center justify-between">
          <Logo variant="blue" size={22} href="/dashboard" />
          <div className="flex items-center gap-1.5">
            {isPreviewMode && (
              <Link
                href={isTutor ? "/dashboard?preview=student" : "/dashboard?preview=tutor"}
                className="px-2.5 py-1 rounded-full border border-[#dce6f8] bg-[#f4f8ff] font-mono text-[10px] font-semibold text-[#060f26]"
              >
                {isTutor ? "Student" : "Tutor"}
              </Link>
            )}
            <NotificationBell />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="p-2 rounded-xl text-[#060f26] hover:bg-[#eff4ff] transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Drawer Overlay */}
        {mobileOpen && (
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-50 md:hidden bg-[#060f26]/50 backdrop-blur-xs flex flex-col justify-start pt-16 px-4 pb-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm mx-auto rounded-[24px] bg-[#060f26] border border-white/15 p-4 text-white shadow-2xl space-y-1"
            >
              <div className="px-3 py-2 mb-1 border-b border-white/10 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7ab2ff]">
                  {isTutor ? "Instructor Portal" : "Student Studio"}
                </span>
                <span className="text-xs font-semibold text-white/80">
                  {displayName}
                </span>
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={withPreviewHref(item.href)}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#0040c1] text-white"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setShowSignOutModal(true);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15 transition-colors mt-1"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-[72px] pb-24 md:pt-7 md:pb-12">
          {children}
        </main>

        {/* Compact Mobile Bottom Dock (< 8% viewport height) */}
        <nav
          aria-label="Mobile quick navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] bg-white/95 backdrop-blur-xl border-t border-[#e3ecfb] px-2 flex items-center justify-around"
        >
          {dockItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={withPreviewHref(item.href)}
                className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-colors ${
                  active ? "text-[#0040c1]" : "text-[#64748b] hover:text-[#060f26]"
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <ConfirmationModal
        isOpen={showSignOutModal}
        title="Sign Out of Cubicle?"
        description="Are you sure you want to end your current session? You will need to log back in to access your dashboard."
        confirmText="Sign Out"
        cancelText="Stay Logged In"
        variant="danger"
        iconName="logout"
        loading={signingOut}
        onConfirm={handleSignOut}
        onCancel={() => setShowSignOutModal(false)}
      />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f6f9ff] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#0040c1] border-t-transparent animate-spin" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
