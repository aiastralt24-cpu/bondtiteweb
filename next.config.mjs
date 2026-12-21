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
    return ["/admin/:path*", "/cms/:path*", "/api/:path*"].map(source => ({source,headers:[{key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"},{key:"Cache-Control",value:"private, no-store"}]}));
  },
  images: {
    formats: ["image/avif", "image/webp"]
  }
};

export default withPayload(nextConfig);
