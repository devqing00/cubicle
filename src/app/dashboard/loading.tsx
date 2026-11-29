"use client";

import React from "react";
import Image from "next/image";

export default function DashboardLoading() {
  return (
    <div className="w-full min-h-[460px] flex flex-col items-center justify-center p-8 text-center font-body space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-[#060f26] border border-white/10 p-3 flex items-center justify-center shadow-sm">
        <Image
          src="/images/cubicle_logo.png"
          alt="Cubicle"
          width={32}
          height={32}
          className="object-contain brightness-0 invert animate-pulse"
          priority
        />
      </div>

      <div>
        <h3 className="font-heading font-bold text-base text-[#060f26]">
          Preparing Studio Workspace
        </h3>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#52607a] mt-1">
          Syncing upcoming rooms and speaking analytics
        </p>
      </div>

      <div className="w-44 h-1 bg-[#dce6f8] rounded-full overflow-hidden">
        <div className="w-1/2 h-full bg-[#0040c1] rounded-full animate-pulse" />
      </div>
    </div>
  );
}
