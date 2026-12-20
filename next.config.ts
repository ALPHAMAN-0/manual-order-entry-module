import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop "next dev" from adding an AGENTS.md file to the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
