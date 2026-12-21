import path from "node:path";
import { fileURLToPath } from "node:url";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { totpPlugin } from "@purposeinplay/payload-totp";
import sharp from "sharp";
import { buildConfig } from "payload";
import { ChangeLog } from "./cms/collections/ChangeLog";
import { Documents } from "./cms/collections/Documents";
import { Media } from "./cms/collections/Media";
import { PageSEO } from "./cms/collections/PageSEO";
import { Products } from "./cms/collections/Products";
import { Redirects } from "./cms/collections/Redirects";
import { Solutions } from "./cms/collections/Solutions";
import { StaticMedia } from "./cms/collections/StaticMedia";
import { Users } from "./cms/collections/Users";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const production = process.env.NODE_ENV === "production";
const buildPhase = process.env.NEXT_PHASE === "phase-production-build";
const databaseURL = process.env.DATABASE_URL;
const usePostgres = Boolean(databaseURL?.startsWith("postgres"));
const s3Enabled = Boolean(process.env.S3_BUCKET && process.env.S3_REGION);
const totpKey = process.env.TOTP_ENCRYPTION_KEY || "";

if (production && !buildPhase && !usePostgres) {
  throw new Error("Set DATABASE_URL to a persistent PostgreSQL database before deploying Payload CMS.");
}

if (production && !buildPhase && !process.env.PAYLOAD_SECRET) {
  throw new Error("Set PAYLOAD_SECRET before deploying Payload CMS.");
}

if (production && !buildPhase && !/^[a-f\d]{64}$/i.test(totpKey)) {
  throw new Error("Set TOTP_ENCRYPTION_KEY to a 64-character hex value before deploying Payload CMS.");
}

if (production && !buildPhase && !process.env.NEXT_PUBLIC_SERVER_URL) {
  throw new Error("Set NEXT_PUBLIC_SERVER_URL to the canonical public site origin before deploying Payload CMS.");
}

if (production && !buildPhase && !s3Enabled) {
  throw new Error("Set S3_BUCKET and S3_REGION for durable Payload image storage before deploying.");
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL,
  secret: process.env.PAYLOAD_SECRET || (buildPhase
    ? "build-only-placeholder-secret-not-valid-at-runtime"
    : "local-development-only-change-before-deploy-573da7a62b2c"),
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname, "app/(payload)/cms"),
      importMapFile: path.resolve(dirname, "app/(payload)/cms/importMap.js"),
    },
    components: {
      graphics: {
        Logo: "@/components/payload/CMSBrand#CMSLogo",
        Icon: "@/components/payload/CMSBrand#CMSIcon",
      },
      beforeDashboard: ["@/components/payload/CMSDashboardIntro"],
      afterNavLinks: ["@/components/payload/CMSNavLinks"],
      views: {
        pageAudit: { Component: "@/components/payload/PageAudit#PageAudit", path: "/page-audit", exact: true, meta: { title: "Page and media audit" } },
        seoTools: { Component: "@/components/payload/SEOTools#SEOTools", path: "/seo-tools", exact: true, meta: { title: "SEO tools" } },
      },
    },
    meta: { titleSuffix: " | Bondtite CMS", title: "Bondtite CMS" },
  },
  routes: {
    admin: "/cms",
    api: "/api/cms",
    graphQL: "/api/cms/graphql",
    graphQLPlayground: "/api/cms/graphql-playground",
  },
  collections: [Users, Products, Solutions, Media, Documents, PageSEO, StaticMedia, Redirects, ChangeLog],
  editor: lexicalEditor(),
  db: usePostgres
    ? postgresAdapter({ pool: { connectionString: databaseURL! } })
    : sqliteAdapter({ client: { url: databaseURL || `file:${path.resolve(dirname, ".data/payload.sqlite")}` }, wal: true }),
  plugins: [
    totpPlugin({ authCollectionSlug: Users.slug, issuer: "Bondtite CMS", forceSetup: true, enforceApiAccess: true }),
    s3Storage({
      enabled: s3Enabled,
      collections: { media: true },
      bucket: process.env.S3_BUCKET || "bondtite-media",
      config: {
        region: process.env.S3_REGION || "ap-south-1",
        ...(process.env.S3_ENDPOINT ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true } : {}),
        ...(process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
          ? { credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY } }
          : {}),
      },
      disableLocalStorage: s3Enabled,
    }),
  ],
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
