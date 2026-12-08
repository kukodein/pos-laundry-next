import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: required so the build output is plain HTML/CSS/JS
  // that Cordova (or Capacitor) can wrap in a native shell.
  // No SSR, no API routes, no next/image optimization server, no middleware.
  output: "export",
  images: {
    unoptimized: true,
  },
  // Cordova serves files via file:// or a custom scheme, so relative
  // asset paths avoid broken references after wrapping.
  trailingSlash: true,
};

export default nextConfig;
