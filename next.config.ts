import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone-сборка для запуска в Docker-контейнере (см. Dockerfile).
  output: "standalone",
};

export default nextConfig;
