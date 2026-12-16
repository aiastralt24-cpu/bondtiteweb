import { serializeJsonLd } from "@/lib/seo";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPage } from "@/components/category-page";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getHomepageData } from "@/lib/content";
import {
  getCategoryBySlug,
  productCategories
} from "@/lib/products";
import { baseUrl, headerCta, mainNavigation } from "@/lib/site";
import { getCMSProductsByCategory } from "@/lib/cms-products";
import { getCMSPageOverrides, withCMSSeo } from "@/lib/cms-seo";
import { CMSPageSections } from "@/components/cms-page-sections";

type Props = {
  params: Promise<{ category: string }>;
};



export function generateStaticParams() {
  return productCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    return {};
  }

  return withCMSSeo(`/products/${category.slug}`, withSeo({
    title: `${category.label} | Bondtite Products`,
    description: category.seoDescription,
    alternates: {
      canonical: `/products/${category.slug}`
    },
    openGraph: {
      title: `${category.label} | Bondtite Products`,
      description: category.seoDescription,
      url: `${baseUrl}/products/${category.slug}`,
      type: "website"
    }
  }));
}

export default async function ProductCategoryRoute({ params }: Props) {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    notFound();
  }

  const data = await getHomepageData();
  const products = await getCMSProductsByCategory(category.slug);
  const seoOverrides = await getCMSPageOverrides(`/products/${category.slug}`);
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Products",
        item: `${baseUrl}/products`
      },
      {
        "@type": "ListItem",
        position: 2,
        name: category.label,
        item: `${baseUrl}/products/${category.slug}`
      }
    ]
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: category.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };

  return (
    <>
      <Header
        navigation={mainNavigation}
        cta={headerCta}
      />
      <CategoryPage category={category} products={products} seoOverrides={seoOverrides} />
      <CMSPageSections sections={seoOverrides?.contentSections} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
      />
      <Footer footer={data.footer} />
    </>
  );
}
