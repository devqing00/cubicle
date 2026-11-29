import React from "react";
import Image from "next/image";

export default function Loading() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] fizens-cobalt-grid-bg flex items-center justify-center pointer-events-none select-none"
    >
      <div className="flex items-center gap-4">
        <div className="fizens-loader-logo flex items-center justify-center">
          <Image
            src="/images/cubicle_logo_white.png"
            alt=""
            width={40}
            height={42}
            style={{ width: "40px", height: "42px" }}
            className="object-contain"
            priority
          />
        </div>
        <span className="fizens-loader-text font-heading text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-white">
          Cubicle
        </span>
      </div>
    </div>
  );
}
