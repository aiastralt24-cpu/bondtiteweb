import Link from "next/link";

export default function CMSNavLinks() {
  return (
    <nav className="bondtite-cms-nav" aria-label="Bondtite CMS tools">
      <Link href="/cms">CMS home</Link>
      <Link href="/cms/page-audit">Page and media audit</Link>
      <Link href="/cms/seo-tools">SEO tools</Link>
      <Link href="/cms/account">Account and security</Link>
    </nav>
  );
}
