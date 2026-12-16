import { brandId, websiteId } from "@/lib/seo";
import { serializeJsonLd } from "@/lib/seo";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { AboutPage } from "@/components/static-pages";
import { getHomepageData } from "@/lib/content";
import { baseUrl, headerCta, mainNavigation } from "@/lib/site";
import { withCMSSeo } from "@/lib/cms-seo";

const baseMetadata: Metadata = withSeo({
  title: "About Bondtite | Wood, Epoxy & Instant Adhesives by Astral",
  description:
    "Meet Bondtite by Astral. Explore adhesives for wood, panels and everyday repairs, discover the product families and follow key brand milestones.",
  alternates: { canonical: "/about" }
});

export async function generateMetadata(): Promise<Metadata> {
  return withCMSSeo("/about", baseMetadata);
}

export default async function AboutRoute() {
  const data = await getHomepageData();
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${baseUrl}/about#page`,
    about: { "@id": brandId },
    isPartOf: { "@id": websiteId },
    name: "About Bondtite",
    url: `${baseUrl}/about`
  };
  return (
    <>
      <Header navigation={mainNavigation} cta={headerCta} />
      <AboutPage />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }} />
      <Footer footer={data.footer} />
    </>
  );
}
