"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  variant?: "blue" | "black" | "white";
  size?: number; // Logo icon height/width in px
  showText?: boolean;
  href?: string;
  className?: string;
}

export default function Logo({
  variant = "blue",
  size = 24,
  showText = true,
  href = "/",
  className = "",
}: LogoProps) {
  const logoContent = (
    <div className={`inline-flex items-center gap-2.5 group cursor-pointer ${className}`}>
      <div className="relative flex items-center justify-center shrink-0">
        <Image
          src="/images/cubicle-logo.png"
          alt="Cubicle Logo"
          width={size}
          height={size}
          unoptimized
          style={{ width: `${size}px`, height: `${size}px` }}
          className="object-contain block transition-transform group-hover:scale-105"
          priority
        />
      </div>
      {showText && (
        <span
          className={`font-heading font-bold text-lg leading-none tracking-tight transition-colors ${
            variant === "white"
              ? "text-white"
              : variant === "black"
              ? "text-text-primary"
              : "text-text-primary group-hover:text-accent-blue"
          }`}
        >
          Cubicle
        </span>
      )}
    </div>
  );

  if (href) {
    return <Link className="flex justify-center items-center w-fit h-9" href={href}>{logoContent}</Link>;
  }

  return logoContent;
}
