import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
