import { baseUrl } from "@/lib/site";
import { identityJsonLd, serializeJsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import { ProductTransition } from "@/components/product-transition";
import { SiteMotion } from "@/components/site-motion";
import "@fontsource/archivo/400.css";
import "@fontsource/archivo/500.css";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/700.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "./palette.css";
import "./globals.css";
import "./bond-refresh.css";
import "./experience.css";
import "./typography.css";
import "./catalogue.css";
import "./applications.css";
import "./resources.css";
import "./product-story.css";
import "./about.css";
import "./contact.css";
import "./footer.css";
import "./home-palette.css";
import "./palette-controls.css";
import "./bond-selector.css";
import "./range-pages.css";
import "./motion-polish.css";
import "./policies.css";
import "./campaign-experience.css";
import "./home-discovery.css";
import "./footer-renewed.css";
import "./home-type-system.css";
import "./fullscreen-menu.css";
import "./page-gutters.css";
import "./hero-header.css";
import "./dealer-partnership.css";
import "./product-media.css";
import "./lead-dashboard.css";
import "./home-section-surfaces.css";
import "./hydra-editorial.css";
import "./cms-content.css";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Bondtite | Adhesives by Astral",
  applicationName: "Bondtite",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
  description:
    "Bondtite adhesives are engineered for demanding workshops, humid sites, dry heat, furniture, fabrication and construction trades."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(identityJsonLd)}}/><SiteMotion /><ProductTransition /></body>
    </html>
  );
}
