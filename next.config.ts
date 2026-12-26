import type { NextConfig } from "next";

// Strategy code runs in this worker. The policy travels with the worker script, so even code that
// escapes Python can only reach this site and the CDN that serves the Python runtime.
const CDN = "https://cdn.jsdelivr.net";
const WORKER_CSP = [
  "default-src 'none'",
  `script-src 'self' ${CDN} 'wasm-unsafe-eval' 'unsafe-eval'`,
  `connect-src 'self' ${CDN}`,
].join("; ");

const nextConfig: NextConfig = {
  serverExternalPackages: ["firebase-admin", "@aws-sdk/client-s3"],
  async headers() {
    return [{ source: "/playground/py-worker.mjs", headers: [{ key: "Content-Security-Policy", value: WORKER_CSP }] }];
  },
  async redirects() {
    return [
      {
        source: "/probstats/interview-drills",
        destination: "/probstats/problem-solving-drills",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
