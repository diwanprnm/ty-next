import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(import.meta.dirname, "../"),
  },
  devIndicators: false,
  // The version banner is free reconnaissance for nobody's benefit.
  poweredByHeader: false,
  /**
   * Browsers enforce these, so they protect a person clicking around, not a
   * script calling the REST API. That is why they sit next to RLS rather than
   * replacing it: RLS decides who may read a row, these decide what the page
   * itself is allowed to do.
   *
   * No CSP here on purpose. A real one needs a per-request nonce, which turns
   * every prerendered route into a dynamic render. That is an architecture
   * change, not a header.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Stop a browser guessing a type and executing what it guessed.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Without this every click out to a saved posting leaks the
          // application uuid in the Referer to Instagram, LinkedIn, anyone.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Clickjacking: the delete button must never be reachable through a
          // transparent iframe on someone else's page.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
