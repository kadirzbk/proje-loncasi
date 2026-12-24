import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  // Tailwind CSS (create-next-app şablonuyla gelen ayar)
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
