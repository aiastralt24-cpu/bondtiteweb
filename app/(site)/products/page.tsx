import { serializeJsonLd } from "@/lib/seo";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ProductPage } from "@/components/product-page";
import { getHomepageData } from "@/lib/content";
import { productCategories } from "@/lib/products";
import { getCMSProducts } from "@/lib/cms-products";
import { getCMSPageOverrides, withCMSSeo } from "@/lib/cms-seo";
import { CMSPageSections } from "@/components/cms-page-sections";
import { baseUrl, headerCta, mainNavigation } from "@/lib/site";



const baseMetadata: Metadata = withSeo({
  title: "Bondtite Products | Adhesives by Chemistry and Application",
  description:
    "Browse Bondtite PVA, epoxy, clear and specialty adhesives by substrate, site condition, cure speed and pack format.",
  alternates: {
    canonical: "/products"
  },
  openGraph: {
    title: "Bondtite Products",
    description:
      "Browse Bondtite adhesives by chemistry, substrate, site condition and application.",
    url: `${baseUrl}/products`,
    type: "website"
  }
});

export async function generateMetadata(): Promise<Metadata> {
  return withCMSSeo("/products", baseMetadata);
}

export default async function Products() {
  const data = await getHomepageData();
  const products = await getCMSProducts();
  const seoOverrides = await getCMSPageOverrides("/products");
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Bondtite Products",
    url: `${baseUrl}/products`,
    hasPart: productCategories.map((category) => ({
      "@type": "CollectionPage",
      name: category.label,
      url: `${baseUrl}/products/${category.slug}`
    }))
  };

  return (
    <>
      <Header navigation={mainNavigation} cta={headerCta} />
      <ProductPage products={products} seoOverrides={seoOverrides} />
      <CMSPageSections sections={seoOverrides?.contentSections} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd) }}
      />
      <Footer footer={data.footer} />
    </>
  );
}
