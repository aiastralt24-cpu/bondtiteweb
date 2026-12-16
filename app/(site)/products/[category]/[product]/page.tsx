import {productSpecifications} from '@/lib/product-specifications';
import { brandId, organizationId } from "@/lib/seo";
import { serializeJsonLd } from "@/lib/seo";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ProductDetailPage } from "@/components/product-detail-page";
import { getHomepageData } from "@/lib/content";
import {
  catalogProducts,
  getCategoryBySlug,
  getProductBySlug,
  getProductPath
} from "@/lib/products";
import { baseUrl, headerCta, mainNavigation } from "@/lib/site";
import { getCMSProduct } from "@/lib/cms-products";
import { getCMSPageOverrides, withCMSSeo } from "@/lib/cms-seo";
import { CMSPageSections } from "@/components/cms-page-sections";

type Props = {
  params: Promise<{ category: string; product: string }>;
};



export function generateStaticParams() {
  return catalogProducts.map((product) => ({
    category: product.categorySlug,
    product: product.slug
  }));
}

export const dynamicParams = true;
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: categorySlug, product: productSlug } = await params;
  const product = await getCMSProduct(categorySlug, productSlug) ?? getProductBySlug(categorySlug, productSlug);
  const category = getCategoryBySlug(categorySlug);

  if (!product || !category) {
    return {};
  }

  return withCMSSeo(getProductPath(product), withSeo({
    title: `${product.name} | ${category.label} | Bondtite`,
    description: product.productSummary,
    alternates: {
      canonical: getProductPath(product)
    },
    openGraph: {
      title: `${product.name} | Bondtite`,
      description: product.productSummary,
      url: `${baseUrl}${getProductPath(product)}`,
      images: [product.image],
      type: "website"
    }
  }));
}

export default async function ProductDetailRoute({ params }: Props) {
  const { category: categorySlug, product: productSlug } = await params;
  const category = getCategoryBySlug(categorySlug);
  const product = await getCMSProduct(categorySlug, productSlug) ?? getProductBySlug(categorySlug, productSlug);

  if (!category || !product) {
    notFound();
  }

  const data = await getHomepageData();
  const seoOverrides = await getCMSPageOverrides(getProductPath(product));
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
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${baseUrl}${getProductPath(product)}`
      }
    ]
  };
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${baseUrl}${getProductPath(product)}#product`,
    url: `${baseUrl}${getProductPath(product)}`,
    manufacturer: { "@id": organizationId },
    name: product.name,
    brand: {
      "@type": "Brand",
      "@id": brandId,
      name: "Bondtite"
    },
    category: category.label,
    image: `${baseUrl}${product.image}`,
    description: product.productSummary,
    ...(product.substrates.length ? {material: product.substrates.join(", ")} : {}),
    additionalProperty: [{"@type":"PropertyValue",name:"Adhesive chemistry",value:product.chemistry}, ...(productSpecifications[product.slug]?.rows ?? []).map(([name,value])=>({"@type":"PropertyValue",name,value}))]
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: product.faqs.map((faq) => ({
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
      <ProductDetailPage category={category} product={product} seoOverrides={seoOverrides} />
      <CMSPageSections sections={seoOverrides?.contentSections} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
      />
      <Footer footer={data.footer} />
    </>
  );
}
