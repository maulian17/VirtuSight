import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js 16 blocks cross-origin requests in dev by default to prevent
  // CSRF-style attacks. The dashboard is served via Cloudflare Tunnel, so
  // every request from a real browser carries Origin: https://virtusight-dev.kanghermen.web.id
  // (different from the dev server's bind hostname of localhost). Whitelist it
  // explicitly — wildcard only if you understand the security implications.
  allowedDevOrigins: [
    "virtusight-dev.kanghermen.web.id",
    "dashboard.kanghermen.web.id",
    "monitor.maulian.my.id",
  ],
};

export default nextConfig;
