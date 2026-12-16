import type { Metadata } from "next";
import { getCMS } from "@/cms";

export type CMSPageOverrides = {
  h1Override?: string;
  leadOverride?: string;
  canonicalPath?: string;
  noIndex?: boolean;
  includeInSitemap?: boolean;
  contentSections?: Array<{ id?: string; heading?: string; body?: unknown }>;
  searchTitle?: string;
  description?: string;
  socialTitle?: string;
  socialDescription?: string;
  socialImage?: string;
};

const urlOf = (upload: unknown) => upload && typeof upload === "object" && "url" in upload && typeof upload.url === "string" ? upload.url : undefined;

export async function getCMSPageOverrides(path: string): Promise<CMSPageOverrides | undefined> {
  try {
    const payload = await getCMS();
    const result = await payload.find({ collection: "page-seo", where: { path: { equals: path } }, limit: 1, depth: 1, overrideAccess: false });
    const doc = result.docs[0] as Record<string, any> | undefined;
    if (!doc) return undefined;
    return {
      h1Override: doc.h1Override,
      leadOverride: doc.leadOverride,
      canonicalPath: doc.canonicalPath,
      noIndex: doc.noIndex,
      includeInSitemap: doc.includeInSitemap,
      contentSections: doc.contentSections,
      searchTitle: doc.searchTitle,
      description: doc.description,
      socialTitle: doc.socialTitle,
      socialDescription: doc.socialDescription,
      socialImage: urlOf(doc.socialImage),
    };
  } catch {
    return undefined;
  }
}

export async function withCMSSeo(path: string, fallback: Metadata): Promise<Metadata> {
  const page = await getCMSPageOverrides(path);
  if (!page) return fallback;
  const canonical = page.canonicalPath || path;
  const title = page.searchTitle || (typeof fallback.title === "string" ? fallback.title : undefined);
  const description = page.description || fallback.description || undefined;
  const noIndex = page.noIndex;
  return {
    ...fallback,
    title,
    description,
    alternates: { ...fallback.alternates, canonical },
    robots: noIndex ? { index: false, follow: false } : fallback.robots,
    openGraph: {
      ...fallback.openGraph,
      title: page.socialTitle || title,
      description: page.socialDescription || description,
      ...(page.socialImage ? { images: [page.socialImage] } : {}),
    },
  };
}
