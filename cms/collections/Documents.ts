import type { CollectionConfig } from "payload";
import { isAdmin, isEditor } from "../access";

export const Documents: CollectionConfig = {
  slug: "documents",
  upload: { staticDir: "private/cms-documents", mimeTypes: ["application/pdf"] },
  admin: { useAsTitle: "filename", defaultColumns: ["filename", "updatedAt"], group: "Website content", description: "Technical documents stay in private storage and are delivered through the consent form." },
  access: { read: isAdmin, create: isEditor, update: isEditor, delete: isAdmin },
  fields: [{ name: "documentKind", type: "select", defaultValue: "tds", options: [{ label: "Technical data sheet", value: "tds" }, { label: "Safety data sheet", value: "sds" }] }],
};
