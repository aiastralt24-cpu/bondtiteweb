import Link from "next/link";
import { getCMS } from "@/cms";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getHomepageData } from "@/lib/content";
import { mainNavigation, headerCta } from "@/lib/site";
import { withSeo } from "@/lib/seo";
import { withCMSSeo } from "@/lib/cms-seo";
import { getCMSPageOverrides } from "@/lib/cms-seo";
import { CMSPageSections } from "@/components/cms-page-sections";

const baseMetadata = withSeo({ title: "Solutions | Bondtite by Astral", description: "Application guides and product recommendations from Bondtite.", alternates: { canonical: "/solutions" } });

export async function generateMetadata() {
  return withCMSSeo("/solutions", baseMetadata);
}

export const revalidate = 60;

export default async function SolutionsIndex() {
  const data = await getHomepageData();
  const seo = await getCMSPageOverrides("/solutions");
  let items: Array<{ title: string; slug: string; introduction: string }> = [];
  try {
    const payload = await getCMS();
    const result = await payload.find({ collection: "solutions", where: { _status: { equals: "published" } }, limit: 100, sort: "title", overrideAccess: false });
    items = result.docs as unknown as typeof items;
  } catch {
    items = [];
  }

  return <><Header navigation={mainNavigation} cta={headerCta} /><main className="cms-solutions container"><span className="mono">Bondtite / Solutions</span><h1>{seo?.h1Override || "Find a way forward."}</h1><p className="cms-solutions__lead">{seo?.leadOverride || "Practical guidance for materials, applications and product selection."}</p>{items.length ? <div className="cms-solutions__grid">{items.map((item) => <article key={item.slug}><span className="mono">Application guide</span><h2><Link href={`/solutions/${item.slug}`}>{item.title}</Link></h2><p>{item.introduction}</p><Link className="cms-solutions__action" href={`/solutions/${item.slug}`}>Read guide</Link></article>)}</div> : <p>There are no published solution guides yet.</p>}</main><CMSPageSections sections={seo?.contentSections} /><Footer footer={data.footer} /></>;
}
