import type { NextConfig } from "next";
import { redirects as redirectRules } from "./src/lib/redirects";

const nextConfig: NextConfig = {
  // Keep Turbopack scoped to this app, not a parent folder with another lockfile.
  turbopack: { root: process.cwd() },
  images: {
    // Add remote image domains here when using real product images
    // remotePatterns: [
    //   { protocol: "https", hostname: "cdn.example.com" },
    // ],
  },

  // Redirects are defined in src/lib/redirects.ts — edit there.
  async redirects() {
    return redirectRules;
  },
};

export default nextConfig;
