import { serializeJsonLd } from "@/lib/seo";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { DealerPage } from "@/components/dealer-page";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getHomepageData } from "@/lib/content";
import { baseUrl, headerCta, mainNavigation } from "@/lib/site";
import { withCMSSeo } from "@/lib/cms-seo";

const baseMetadata: Metadata = withSeo({
  title: "Become a Bondtite Dealer | Partner with Astral Adhesives",
  description:
    "Apply to become a Bondtite dealer. Partner with Astral-backed adhesive products for furniture, construction, DIY, upholstery and repair markets.",
  alternates: { canonical: "/become-a-dealer" }
});

export async function generateMetadata(): Promise<Metadata> {
  return withCMSSeo("/become-a-dealer", baseMetadata);
}

export default async function BecomeADealerRoute() {
  const data = await getHomepageData();
  const dealerJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Become a Bondtite Dealer",
    description: baseMetadata.description,
    url: `${baseUrl}/become-a-dealer`
  };

  return (
    <>
      <Header navigation={mainNavigation} cta={headerCta} />
      <DealerPage />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(dealerJsonLd) }} />
      <Footer footer={data.footer} showContact={false} />
    </>
  );
}
