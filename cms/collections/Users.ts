import type { CollectionConfig } from "payload";
import { isAdmin } from "../access";

const makeFirstUserAdmin = async ({ data, operation, req }: { data: Record<string, any>; operation: string; req: any }) => {
  if (operation === "create" && !req.user) {
    const count = await req.payload.count({ collection: "users", overrideAccess: true });
    if (count.totalDocs === 0) data.role = "admin";
  }
  return data;
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: { tokenExpiration: 60 * 60 * 8, maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  admin: { useAsTitle: "email", defaultColumns: ["email", "role", "updatedAt"] },
  access: {
    admin: ({ req }) => req.user?.role === "admin",
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: { beforeChange: [makeFirstUserAdmin] },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "role", type: "select", required: true, defaultValue: "editor", options: [
      { label: "Administrator", value: "admin" },
      { label: "Editor", value: "editor" },
    ] },
  ],
};
