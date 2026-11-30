import type { NextConfig } from "next";

const EMBED_ALLOWED_ANCESTORS = [
  "'self'",
  "https://trans.kspmitrasejatipersada.com",
  "https://*.kspmitrasejatipersada.com",
  ...(process.env.NODE_ENV !== "production"
    ? ["http://localhost:*", "http://127.0.0.1:*"]
    : []),
].join(" ");

const nextConfig: NextConfig = {
  logging: {
    fetches: {
      fullUrl: true,
      hmrRefreshes: true,
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    dangerouslyAllowSVG: true,
    qualities: [25, 75, 80],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  headers() {
    return Promise.resolve([
      {
        source: "/embed/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${EMBED_ALLOWED_ANCESTORS}`,
          },
        ],
      },
      {
        source: "/((?!embed(?:/|$)).*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ],
      },
    ]);
  },
};

export default nextConfig;
