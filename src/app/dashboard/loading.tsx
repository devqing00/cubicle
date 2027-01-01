"use client";

import React from "react";
import Image from "next/image";

export default function DashboardLoading() {
  return (
    <div className="w-full min-h-[420px] flex flex-col items-center justify-center p-8 text-center font-body gap-3.5">
      <Image
        src="/images/cubicle-logo.png"
        alt="Cubicle"
        width={44}
        height={44}
        unoptimized
        style={{ width: "44px", height: "44px" }}
        className="object-contain block animate-pulse"
        priority
      />
      <span className="font-heading text-sm font-semibold text-[#060f26] tracking-tight">
        Cubicle
      </span>
    </div>
  );
}
