import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@autodev/tetris-engine"],
  turbopack: {
    root: ".",
  },
};

export default nextConfig;
