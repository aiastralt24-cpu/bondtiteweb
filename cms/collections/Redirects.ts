import type { CollectionConfig } from "payload";
import { isAdmin, isEditor, recordChange } from "../access";

export const Redirects: CollectionConfig = {
  slug: "redirects",
  admin: { useAsTitle: "from", defaultColumns: ["from", "to", "permanent", "updatedAt"], group: "SEO" },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isAdmin },
  hooks: { afterChange: [recordChange("redirects")] },
  fields: [
    { name: "from", type: "text", required: true, unique: true, validate: (value: unknown) => typeof value === "string" && value.startsWith("/") ? true : "Enter a site path starting with /." },
    { name: "to", type: "text", required: true },
    { name: "permanent", type: "checkbox", defaultValue: true },
    { name: "enabled", type: "checkbox", defaultValue: true },
  ],
};
