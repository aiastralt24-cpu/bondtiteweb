import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig = {
  agentRules: false,
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  outputFileTracingIncludes: {
    "/api/tds": ["./private/documents/*-tds.pdf", "./private/cms-documents/*.pdf"]
  },
  async redirects() {
    return [{source:'/products/epoxy-adhesives/bondtite-uniweld',destination:'/products/acrylic-adhesives/bondtite-uniweld',permanent:true}];
  },
  async headers() {
    const baseline = {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none';" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=31536000" }
      ]
    };
    const privateRoutes = ["/admin/:path*", "/cms/:path*", "/api/:path*"].map(source => ({
      source,
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "Cache-Control", value: "private, no-store" }
      ]
    }));
    return [baseline, ...privateRoutes];
  },
  images: {
    formats: ["image/avif", "image/webp"]
  }
};

export default withPayload(nextConfig);
