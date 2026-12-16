import type { CollectionConfig } from "payload";
import { isEditor } from "../access";

export const Media: CollectionConfig = {
  slug: "media",
  upload: {
    staticDir: "public/media",
    mimeTypes: ["image/*"],
    imageSizes: [
      { name: "card", width: 800, height: 600, fit: "inside" },
      { name: "thumbnail", width: 320, height: 240, fit: "inside" },
    ],
  },
  admin: { useAsTitle: "filename", defaultColumns: ["filename", "altText", "updatedAt"] },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isEditor },
  fields: [
    { name: "altText", type: "text", admin: { description: "Describe the image for screen readers. Leave blank only when marked decorative." }, validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => siblingData?.decorative || (typeof value === "string" && value.trim()) ? true : "Add alt text or mark this image decorative." },
    { name: "decorative", type: "checkbox", defaultValue: false, admin: { description: "The image adds no information and should be hidden from screen readers." } },
    { name: "caption", type: "text" },
  ],
};
