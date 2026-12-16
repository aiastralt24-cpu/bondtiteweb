import type { CollectionConfig } from "payload";

export const ChangeLog: CollectionConfig = {
  slug: "change-log",
  admin: { useAsTitle: "title", defaultColumns: ["collection", "title", "action", "editor", "changedAt"], group: "Administration" },
  access: { read: ({ req }) => req.user?.role === "admin", create: () => false, update: () => false, delete: () => false },
  fields: [
    { name: "collection", type: "text", required: true },
    { name: "documentId", type: "text", required: true },
    { name: "title", type: "text", required: true },
    { name: "action", type: "text", required: true },
    { name: "editor", type: "text" },
    { name: "changedAt", type: "date", required: true },
  ],
};
