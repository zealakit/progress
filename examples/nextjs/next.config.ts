import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@zealakit/progress-react"],
  agentRules: false,
};

export default nextConfig;
