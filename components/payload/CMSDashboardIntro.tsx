import Link from "next/link";

export default function CMSDashboardIntro() {
  return (
    <section className="bondtite-cms-welcome">
      <p className="bondtite-cms-eyebrow">BONDTITE CONTENT WORKSPACE</p>
      <h1>Welcome to Bondtite CMS</h1>
      <p>Manage product information, solution guides, page SEO, and media from one place.</p>
      <div>
        <Link href="/cms/collections/products">Manage products</Link>
        <Link href="/cms/collections/solutions">Edit solution guides</Link>
        <Link href="/cms/collections/page-seo">Page SEO</Link>
        <Link href="/cms/page-audit">Run page and media audit</Link>
      </div>
    </section>
  );
}
