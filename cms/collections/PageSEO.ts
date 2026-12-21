import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isEditor, recordChange } from "../access";

const revalidateSeo = async ({ doc }: { doc: Record<string, any> }) => {
  try {
    if (typeof doc.path === "string") revalidatePath(doc.path);
    revalidatePath("/sitemap.xml");
  } catch {
    // The local API may run outside a Next.js request context.
  }
  return doc;
};

export const PageSEO: CollectionConfig = {
  slug: "page-seo",
  labels: { singular: "Page SEO", plural: "Page SEO" },
  admin: { useAsTitle: "path", defaultColumns: ["path", "searchTitle", "noIndex", "updatedAt"], group: "SEO" },
  access: { read: () => true, create: isEditor, update: isEditor, delete: ({ req }) => req.user?.role === "admin" },
  hooks: { afterChange: [recordChange("page-seo"), revalidateSeo] },
  fields: [
    { name: "path", type: "text", required: true, unique: true, index: true, admin: { description: "Registered website path, such as /products/epoxy-adhesives." } },
    { name: "searchTitle", type: "text" },
    { name: "description", type: "textarea" },
    { name: "h1Override", type: "text" },
    { name: "keywords", type: "array", fields: [{ name: "value", type: "text", required: true }] },
    { name: "socialTitle", type: "text" },
    { name: "socialDescription", type: "textarea" },
    { name: "socialImage", type: "upload", relationTo: "media" },
    { name: "leadOverride", type: "textarea" },
    { name: "contentSections", type: "array", fields: [{ name: "heading", type: "text", required: true }, { name: "body", type: "richText", required: true }] },
    { name: "canonicalPath", type: "text" },
    { name: "noIndex", type: "checkbox", defaultValue: false },
    { name: "includeInSitemap", type: "checkbox", defaultValue: true },
  ],
};
