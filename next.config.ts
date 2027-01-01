import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "*.run.app",
    "**.run.app",
    "*.googleusercontent.com",
    "**.googleusercontent.com",
    "*.aistudio.google.com",
    "**.google.com",
  ],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  serverExternalPackages: ["firebase-admin"],
  experimental: {
    optimizePackageImports: ["lucide-react", "motion/react", "recharts"],
  },
};

export default nextConfig;
