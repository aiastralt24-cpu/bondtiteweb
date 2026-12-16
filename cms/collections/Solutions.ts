import type { CollectionConfig } from "payload";
import { isEditor, preventEditorPublishing, publishedOrEditor, recordChange } from "../access";
import { revalidatePath } from "next/cache";

const revalidateSolution = async ({ doc, req }: { doc: Record<string, any>; req: any }) => {
  try {
    revalidatePath("/solutions");
    revalidatePath(`/solutions/${doc.slug}`);
  } catch {
    // Local API scripts can run outside a Next.js request context.
  }
  return doc;
};

export const Solutions: CollectionConfig = {
  slug: "solutions",
  admin: { useAsTitle: "title", defaultColumns: ["title", "slug", "_status", "updatedAt"], group: "Website content" },
  versions: { drafts: { autosave: true }, maxPerDoc: 30 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: ({ req }) => req.user?.role === "admin" },
  hooks: { beforeChange: [preventEditorPublishing], afterChange: [recordChange("solutions"), revalidateSolution] },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "introduction", type: "textarea", required: true },
    { name: "body", type: "richText", required: true },
    { name: "recommendedProducts", type: "relationship", relationTo: "products", hasMany: true },
    { name: "considerations", type: "array", fields: [{ name: "text", type: "textarea", required: true }] },
    { name: "faqs", type: "array", fields: [{ name: "question", type: "text", required: true }, { name: "answer", type: "textarea", required: true }] },
  ],
};
