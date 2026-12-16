import type { Access, CollectionBeforeChangeHook } from "payload";

export const isAdmin: Access = ({ req }) => req.user?.role === "admin";

export const isEditor: Access = ({ req }) => Boolean(req.user);

export const publishedOrEditor: Access = ({ req }) =>
  req.user ? true : { _status: { equals: "published" } };

export const preventEditorPublishing: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.user?.role === "editor" && data?._status === "published") {
    throw new Error("Only an administrator can publish content.");
  }
  return data;
};

export function recordChange(collection: string) {
  return async ({ doc, operation, req }: { doc: Record<string, unknown>; operation: string; req: any }) => {
    if (!req.user) return doc;
    await req.payload.create({
      collection: "change-log",
      overrideAccess: true,
      data: {
        collection,
        documentId: String(doc.id),
        title: String(doc.name ?? doc.title ?? doc.path ?? doc.slug ?? doc.id),
        action: operation,
        editor: req.user.email,
        changedAt: new Date().toISOString(),
      },
    });
    return doc;
  };
}

