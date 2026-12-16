import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getCMS } from "@/cms";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductPack } from "@/components/product-pack";
import { getHomepageData } from "@/lib/content";
import { getCMSProducts } from "@/lib/cms-products";
import { getCMSPageOverrides, withCMSSeo } from "@/lib/cms-seo";
import { CMSPageSections } from "@/components/cms-page-sections";
import { withSeo } from "@/lib/seo";
import { headerCta, mainNavigation } from "@/lib/site";
import { getProductPath } from "@/lib/products";

type Args = { params: Promise<{ solution: string }> };
export const dynamicParams = true;
export const revalidate = 60;

async function getSolution(slug: string) {
  try {
    const payload = await getCMS();
    const result = await payload.find({ collection: "solutions", where: { slug: { equals: slug }, _status: { equals: "published" } }, limit: 1, depth: 1, overrideAccess: false });
    return result.docs[0] as Record<string, any> | undefined;
  } catch {
    return undefined;
  }
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { solution: slug } = await params;
  const solution = await getSolution(slug);
  if (!solution) return {};
  return withCMSSeo(`/solutions/${slug}`, withSeo({ title: `${solution.title} | Bondtite Solutions`, description: solution.introduction, alternates: { canonical: `/solutions/${slug}` } }));
}

export default async function SolutionPage({ params }: Args) {
  const { solution: slug } = await params;
  const [solution, siteData, products, seoOverrides] = await Promise.all([getSolution(slug), getHomepageData(), getCMSProducts(), getCMSPageOverrides(`/solutions/${slug}`)]);
  if (!solution) notFound();
  const relatedSlugs = Array.isArray(solution.recommendedProducts) ? solution.recommendedProducts.map((item: { slug?: string }) => item.slug).filter(Boolean) : [];
  const related = products.filter((product) => relatedSlugs.includes(product.slug));
  return <><Header navigation={mainNavigation} cta={headerCta} /><main className="cms-solution container"><nav className="breadcrumbs"><Link href="/solutions">Solutions</Link><span aria-current="page">{solution.title}</span></nav><header><span className="mono">Bondtite / Application guide</span><h1>{seoOverrides?.h1Override || solution.title}</h1><p>{seoOverrides?.leadOverride || solution.introduction}</p></header><article className="cms-solution__body"><RichText data={solution.body} /></article>{Array.isArray(solution.considerations) && solution.considerations.length > 0 && <section><h2>Things to consider</h2><ul>{solution.considerations.map((item: { id?: string; text?: string }) => <li key={item.id ?? item.text}>{item.text}</li>)}</ul></section>}{related.length > 0 && <section className="cms-solution__products"><h2>Recommended products</h2><div>{related.map((product) => <Link key={product.id} href={getProductPath(product)}><ProductPack product={product} normalized /><span>{product.label}</span></Link>)}</div></section>}{Array.isArray(solution.faqs) && solution.faqs.length > 0 && <section><h2>Common questions</h2><div className="product-story__faqs">{solution.faqs.map((faq: { id?: string; question: string; answer: string }) => <details key={faq.id ?? faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>}</main><CMSPageSections sections={seoOverrides?.contentSections} /><Footer footer={siteData.footer} /></>;
}
