"use client";

import { useState } from "react";
import { Gutter } from "@payloadcms/ui";

type PageRecord = { id: string | number; path: string; h1Override?: string; noIndex?: boolean; includeInSitemap?: boolean };
type StaticMediaRecord = { id: string | number; assetPath: string; altText?: string; decorative?: boolean; pagePaths?: Array<{ path: string }> };
type PageResult = PageRecord & { title: string; h1: string; h1Count: number; canonical: string; noindex: boolean; inSitemap: boolean };
type MissingAsset = { assetPath: string; pages: string[]; altText: string; decorative: boolean; id?: string | number };
type Docs<T> = { docs?: T[] };

async function getDocs<T>(collection: string): Promise<T[]> {
  const response = await fetch(`/api/cms/${collection}?limit=1000&depth=0`, { credentials: "same-origin", cache: "no-store" });
  if (!response.ok) throw new Error(`Could not load ${collection} records.`);
  const data = await response.json() as Docs<T>;
  return data.docs ?? [];
}

export function PageAudit() {
  const [pages, setPages] = useState<PageResult[]>([]);
  const [assets, setAssets] = useState<MissingAsset[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const scan = async () => {
    setBusy(true);
    setMessage("Loading registered website pages and media records…");
    try {
      const [pageRecords, mediaRecords, productDocs, solutionDocs, sitemapResponse] = await Promise.all([
        getDocs<PageRecord>("page-seo"),
        getDocs<StaticMediaRecord>("static-media"),
        getDocs<{ slug: string; range: string }>("products"),
        getDocs<{ slug: string }>("solutions"),
        fetch("/sitemap.xml", { cache: "no-store" }),
      ]);
      const registered = new Map(pageRecords.map((page) => [page.path, page]));
      for (const product of productDocs) registered.set(`/products/${product.range}/${product.slug}`, registered.get(`/products/${product.range}/${product.slug}`) ?? { id: "", path: `/products/${product.range}/${product.slug}` });
      for (const solution of solutionDocs) registered.set(`/solutions/${solution.slug}`, registered.get(`/solutions/${solution.slug}`) ?? { id: "", path: `/solutions/${solution.slug}` });
      const sitemapText = sitemapResponse.ok ? await sitemapResponse.text() : "";
      const sitemapPaths = new Set(Array.from(sitemapText.matchAll(/<loc>(.*?)<\/loc>/g), (match) => {
        try { return new URL(match[1], window.location.origin).pathname; } catch { return ""; }
      }));
      const registeredPages = [...registered.values()];
      const scanned: PageResult[] = [];
      const assetPages = new Map<string, Set<string>>();
      for (let start = 0; start < registeredPages.length; start += 8) {
        const batch = registeredPages.slice(start, start + 8);
        const results = await Promise.all(batch.map(async (page) => {
          try {
            const response = await fetch(page.path, { cache: "no-store" });
            const html = await response.text();
            const document = new DOMParser().parseFromString(html, "text/html");
            for (const image of Array.from(document.images)) {
              const pathname = new URL(image.src, window.location.origin).pathname;
              if (!pathname.startsWith("/assets/") || image.hasAttribute("alt")) continue;
              const pageSet = assetPages.get(pathname) ?? new Set<string>();
              pageSet.add(page.path);
              assetPages.set(pathname, pageSet);
            }
            return {
              ...page,
              title: document.title || "Missing title",
              h1: document.querySelector("h1")?.textContent?.trim() || "Missing H1",
              h1Count: document.querySelectorAll("h1").length,
              canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "Missing canonical",
              noindex: /noindex/i.test(document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "") || Boolean(page.noIndex),
              inSitemap: sitemapPaths.has(page.path) && page.includeInSitemap !== false,
            } satisfies PageResult;
          } catch {
            return { ...page, title: "Page could not be scanned", h1: "Unavailable", h1Count: 0, canonical: "Unavailable", noindex: Boolean(page.noIndex), inSitemap: false } satisfies PageResult;
          }
        }));
        scanned.push(...results);
        setMessage(`Scanned ${scanned.length} of ${registeredPages.length} pages…`);
      }
      const mediaByPath = new Map(mediaRecords.map((record) => [record.assetPath, record]));
      setPages(scanned);
      setAssets([...assetPages].map(([assetPath, pagePaths]) => {
        const record = mediaByPath.get(assetPath);
        return { assetPath, pages: [...pagePaths], altText: record?.altText ?? "", decorative: Boolean(record?.decorative), id: record?.id };
      }));
      setMessage(`Scanned ${scanned.length} pages and found ${assetPages.size} static images missing an alt attribute.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The audit could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const updatePage = (path: string, h1: string) => setPages((current) => current.map((page) => page.path === path ? { ...page, h1 } : page));
  const updateAsset = (assetPath: string, patch: Partial<MissingAsset>) => setAssets((current) => current.map((asset) => asset.assetPath === assetPath ? { ...asset, ...patch } : asset));

  const saveH1 = async (page: PageResult) => {
    try {
      const existing = (await getDocs<PageRecord>("page-seo")).find((record) => record.path === page.path);
      const response = await fetch(existing ? `/api/cms/page-seo/${existing.id}` : "/api/cms/page-seo", {
        method: existing ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(existing ? { h1Override: page.h1 } : { path: page.path, h1Override: page.h1 }),
      });
      if (!response.ok) throw new Error("Could not save this H1 override.");
      setMessage(`Saved the H1 override for ${page.path}.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the H1 override."); }
  };

  const saveAsset = async (asset: MissingAsset) => {
    try {
      const existing = asset.id ?? (await getDocs<StaticMediaRecord>("static-media")).find((record) => record.assetPath === asset.assetPath)?.id;
      const response = await fetch(existing ? `/api/cms/static-media/${existing}` : "/api/cms/static-media", {
        method: existing ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(existing
          ? { altText: asset.decorative ? "" : asset.altText, decorative: asset.decorative, pagePaths: asset.pages.map((path) => ({ path })) }
          : { assetPath: asset.assetPath, altText: asset.decorative ? "" : asset.altText, decorative: asset.decorative, pagePaths: asset.pages.map((path) => ({ path })) }),
      });
      if (!response.ok) throw new Error("Could not save this image description.");
      setMessage(`Saved the image description for ${asset.assetPath}.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the image description."); }
  };

  return <Gutter>
    <div className="bondtite-cms-audit">
      <p className="bondtite-cms-eyebrow">SEO AND ACCESSIBILITY</p>
      <h1>Page and media audit</h1>
      <p>Scan registered pages for heading structure, canonical URLs, indexing, sitemap inclusion, and missing alt attributes on static images.</p>
      <button type="button" onClick={scan} disabled={busy}>{busy ? "Scanning…" : "Scan website"}</button>
      <p role="status">{message}</p>
      {pages.length > 0 && <section><h2>Pages ({pages.length})</h2><div className="bondtite-cms-audit__table"><table><thead><tr><th>Path</th><th>H1 count</th><th>Rendered H1 / override</th><th>Canonical</th><th>Index</th><th>Sitemap</th><th>Save</th></tr></thead><tbody>{pages.map((page) => <tr key={page.path}><th scope="row"><a href={page.path} target="_blank" rel="noreferrer">{page.path}</a><small>{page.title}</small></th><td data-ok={page.h1Count === 1}>{page.h1Count}</td><td><input aria-label={`H1 override for ${page.path}`} value={page.h1} onChange={(event) => updatePage(page.path, event.target.value)} /></td><td data-ok={page.canonical !== "Missing canonical"}>{page.canonical}</td><td>{page.noindex ? "No index" : "Index"}</td><td>{page.inSitemap ? "Included" : "Not included"}</td><td><button type="button" onClick={() => saveH1(page)}>Edit H1</button></td></tr>)}</tbody></table></div></section>}
      {assets.length > 0 && <section><h2>Static images missing alt text ({assets.length})</h2><div className="bondtite-cms-audit__media">{assets.map((asset) => <article key={asset.assetPath}><strong>{asset.assetPath}</strong><span>Used on {asset.pages.join(", ")}</span><label><input type="checkbox" checked={asset.decorative} onChange={(event) => updateAsset(asset.assetPath, { decorative: event.target.checked })} />Decorative</label><label>Alt text<input value={asset.altText} disabled={asset.decorative} onChange={(event) => updateAsset(asset.assetPath, { altText: event.target.value })} /></label><button type="button" onClick={() => saveAsset(asset)}>Save alt text</button></article>)}</div></section>}
    </div>
  </Gutter>;
}
