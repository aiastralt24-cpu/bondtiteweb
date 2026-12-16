import type { CollectionConfig } from "payload";
import { isEditor, preventEditorPublishing, publishedOrEditor, recordChange } from "../access";
import { revalidatePath } from "next/cache";

const ranges = ["woodworking", "sprayable-rubber-adhesives", "epoxy-adhesives", "stone-care", "cyanoacrylates", "synthetic-rubber-adhesives", "industrial-adhesives", "acrylic-adhesives"];
const textList = (name: string, label: string) => ({ name, type: "array" as const, label, fields: [{ name: "value", type: "text" as const, required: true }] });

const ensureTdsFlag = ({ data }: { data: Record<string, any> }) => {
  if (data.technicalDataSheet || data.technicalDataSheetPath) data.hasTds = true;
  return data;
};

const revalidateProduct = async ({ doc, req }: { doc: Record<string, any>; req: any }) => {
  try {
    revalidatePath("/products");
    revalidatePath(`/products/${doc.range}`);
    revalidatePath(`/products/${doc.range}/${doc.slug}`);
    revalidatePath("/sitemap.xml");
  } catch {
    // Local API scripts can run outside a Next.js request context.
  }
  return doc;
};

export const Products: CollectionConfig = {
  slug: "products",
  admin: { useAsTitle: "name", defaultColumns: ["name", "range", "chemistry", "_status", "updatedAt"], group: "Website content", description: "Product details render through Bondtite’s existing product page template." },
  versions: { drafts: { autosave: true }, maxPerDoc: 30 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: ({ req }) => req.user?.role === "admin" },
  hooks: { beforeChange: [preventEditorPublishing, ensureTdsFlag], afterChange: [recordChange("products"), revalidateProduct] },
  fields: [
    { name: "name", type: "text", required: true, index: true },
    { name: "slug", type: "text", required: true, unique: true, index: true },
    { name: "range", type: "select", required: true, options: ranges.map((value) => ({ label: value.replaceAll("-", " "), value })) },
    { name: "chemistry", type: "text", required: true },
    { name: "positioning", type: "text" },
    { name: "description", type: "textarea", required: true },
    { name: "image", type: "upload", relationTo: "media" },
    { name: "imagePath", type: "text", admin: { description: "Optional path to a product image already in /public/assets." } },
    { name: "imageAlt", type: "text" },
    { name: "gallery", type: "array", fields: [
      { name: "image", type: "upload", relationTo: "media" },
      { name: "imagePath", type: "text" },
      { name: "altText", type: "text", required: true },
      { name: "label", type: "text", required: true },
    ] },
    textList("applications", "Applications"),
    textList("environments", "Environments"),
    textList("substrates", "Substrates"),
    textList("features", "Product features"),
    textList("limitations", "Limitations"),
    textList("steps", "How to use"),
    { name: "packSizes", type: "text" },
    { name: "condition", type: "text" },
    { name: "cure", type: "text" },
    { name: "setTime", type: "text" },
    { name: "openTime", type: "text" },
    { name: "clampTime", type: "text" },
    { name: "waterResistance", type: "text" },
    { name: "shelfLife", type: "text" },
    { name: "storage", type: "textarea" },
    { name: "technicalDataSheet", type: "upload", relationTo: "documents" },
    { name: "technicalDataSheetPath", type: "text" },
    { name: "hasTds", type: "checkbox", admin: { readOnly: true, position: "sidebar" } },
    { name: "faqs", type: "array", fields: [{ name: "question", type: "text", required: true }, { name: "answer", type: "textarea", required: true }] },
    { name: "sortOrder", type: "number", defaultValue: 100 },
    { name: "sourceUrl", type: "text" },
    { name: "sourceNote", type: "text", admin: { description: "Internal source or revision note for product claims." } },
  ],
};
