import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isEditor, recordChange } from "../access";

const revalidateMediaPages = async ({ doc }: { doc: Record<string, any> }) => {
  try {
    for (const item of doc.pagePaths ?? []) if (item.path) revalidatePath(item.path);
  } catch {
    // The local API may run outside a Next.js request context.
  }
  return doc;
};

export const StaticMedia: CollectionConfig = {
  slug: "static-media",
  admin: { useAsTitle: "assetPath", defaultColumns: ["assetPath", "altText", "decorative", "updatedAt"], group: "SEO" },
  access: { read: () => true, create: isEditor, update: isEditor, delete: ({ req }) => req.user?.role === "admin" },
  hooks: { afterChange: [recordChange("static-media"), revalidateMediaPages] },
  fields: [
    { name: "assetPath", type: "text", required: true, unique: true, validate: (value: unknown) => typeof value === "string" && value.startsWith("/assets/") ? true : "Use a path under /assets/." },
    { name: "altText", type: "text" },
    { name: "decorative", type: "checkbox", defaultValue: false },
    { name: "pagePaths", type: "array", fields: [{ name: "path", type: "text", required: true }] },
  ],
};
