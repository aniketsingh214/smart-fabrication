import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  distDir: process.env.SF_NEXT_DIST_DIR || ".next",
  images: {
    unoptimized: process.env.NODE_ENV !== "production",
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }]
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      {key:"X-Content-Type-Options", value:"nosniff"},
      {key:"X-Frame-Options", value:"DENY"},
      {key:"Referrer-Policy", value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy", value:"camera=(self), microphone=(), geolocation=()"},
    ] }];
  },
};
export default config;
