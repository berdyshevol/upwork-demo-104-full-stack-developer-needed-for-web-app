import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the workspace root to this project so the parent monorepo lockfile
  // doesn't get picked up (avoids the "multiple lockfiles" inference warning).
  turbopack: {
    root: path.resolve(".") as string,
  },
};

export default nextConfig;
