import path from "node:path";
import { fileURLToPath } from "node:url";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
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

if (production && !buildPhase && !usePostgres) {
  throw new Error("Set DATABASE_URL to a persistent PostgreSQL database before deploying Payload CMS.");
}

if (production && !buildPhase && !process.env.PAYLOAD_SECRET) {
  throw new Error("Set PAYLOAD_SECRET before deploying Payload CMS.");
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
