"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import StudentDashboard from "@/components/dashboard/StudentDashboard";
import TutorDashboard from "@/components/dashboard/TutorDashboard";
import {
  DEMO_STUDENT_USER,
  DEMO_TUTOR_USER,
} from "@/lib/dashboard-analytics";

function DashboardOverviewContent() {
  const { userData, loading } = useAuth();
  const searchParams = useSearchParams();
  const previewParam = searchParams.get("preview");

  // Always prefer real authenticated user when signed in
  if (userData) {
    if (userData.role === "tutor") {
      return <TutorDashboard userData={userData} />;
    }
    return <StudentDashboard userData={userData} />;
  }

  // Deterministic interactive preview when explicitly requested via ?preview=student|tutor
  if (previewParam === "tutor") {
    return <TutorDashboard userData={DEMO_TUTOR_USER} previewMode />;
  }
  if (previewParam === "student") {
    return <StudentDashboard userData={DEMO_STUDENT_USER} previewMode />;
  }

  if (loading || !userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px] gap-4">
        <div className="w-10 h-10 rounded-full border-[3px] border-[#0040c1] border-t-transparent animate-spin" />
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#52607a]">
          Loading studio workspace...
        </p>
      </div>
    );
  }

  return null;
}

export default function DashboardOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[360px] gap-4">
          <div className="w-10 h-10 rounded-full border-[3px] border-[#0040c1] border-t-transparent animate-spin" />
        </div>
      }
    >
      <DashboardOverviewContent />
    </Suspense>
  );
}
