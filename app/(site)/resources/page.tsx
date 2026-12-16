import { serializeJsonLd } from "@/lib/seo";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ResourcesPage } from "@/components/resource-pages";
import { getHomepageData } from "@/lib/content";
import { baseUrl, headerCta, mainNavigation, siteResources } from "@/lib/site";
import { withCMSSeo } from "@/lib/cms-seo";

const baseMetadata: Metadata = withSeo({
  title: "Resources | Bondtite Technical Data and Guides",
  description:
    "Access Bondtite technical data sheets, application guides, certifications and trade support resources.",
  alternates: { canonical: "/resources" }
});

export async function generateMetadata(): Promise<Metadata> {
  return withCMSSeo("/resources", baseMetadata);
}

export default async function ResourcesRoute() {
  const data = await getHomepageData();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Bondtite Resources",
    url: `${baseUrl}/resources`,
    hasPart: siteResources.map((resource) => ({
      "@type": "Article",
      headline: resource.title,
      url: `${baseUrl}/resources/${resource.slug}`
    }))
  };

  return (
    <>
      <Header navigation={mainNavigation} cta={headerCta} />
      <ResourcesPage />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <Footer footer={data.footer} />
    </>
  );
}
