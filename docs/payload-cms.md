# Bondtite CMS

The Bondtite website uses Payload at `/cms`. Products and solution guides are stored in Payload and rendered through the existing Bondtite site templates. Page SEO records add search/social metadata, H1 and lead overrides, canonical/indexing controls, sitemap inclusion, and optional rich-text sections on product and solution pages.

## Run locally

Payload 3.96 requires Node.js 24.22.3 or newer in the Node 24 line. From the project root:

```sh
npm install
npm run cms:seed
npm run dev
```

Open `http://localhost:3001/cms` (or the port used by your local Next server). On a fresh local database, choose **Create first user**. The first account is assigned the administrator role. Later accounts must be created by an administrator; editors can write drafts and administrators can publish them. Sign in with an authenticator app and complete the required MFA setup for the first account.

Local content is stored in `.data/payload.sqlite` (ignored by Git). The initial seed adds the existing product catalogue as published product records; records with the same slug are left alone on later seed runs.

## Product editing

Open **Products** to edit a product or create one. Keep its slug stable after launch because it is used in the public route. Select the product range, add approved product details, images and an optional TDS, then save a draft for review. An administrator can publish it. Product pages use the current website template at `/products/{range}/{slug}`. Use the product's source note to record the reference used for technical claims; confirm specifications against the current Astral technical data sheet before publishing.

Use the **Media** collection for public images and the **Documents** collection for private PDF files. Attach a TDS to its product record so the website's TDS endpoint can serve it.

## Solution guides

Open **Solutions** to create or edit an application guide. Add an introduction, rich-text body, related products, considerations, and FAQs. Save a draft, review it, and publish it when ready. Published guides appear at `/solutions/{slug}`.

## SEO and image descriptions

**Page SEO** records are keyed by website path, for example `/products/epoxy-adhesives` or `/solutions`. Set the search title and description, social sharing values, H1/lead overrides, canonical path, indexing, and sitemap inclusion. Optional rich-text sections render after the main content on product listings, product categories, product detail pages, and solution pages.

**Static Media** stores alt-text overrides for existing images under `/assets/`. Mark an image decorative when it conveys no information. Uploaded image alt text is stored on its Media record. Open **Page and media audit** to scan registered pages for H1 count, canonical URL, indexing, sitemap inclusion, and static images with no alt attribute. The audit view can save H1 overrides to Page SEO records and alt-text/decorative settings to Static Media records. The page SEO collection remains available for title, description, canonical and social fields.

## Publishing and deployment

Products and solutions have drafts and version history. Editors cannot publish; administrators can publish and delete. CMS edits are recorded in **Change Log**. Page SEO and static-media records are saved directly.

The CMS admin uses Bondtite branding and links to the CMS home, Page and media audit, SEO tools, and account security. TOTP MFA is required for CMS accounts. Production runtime requires `PAYLOAD_SECRET`, a persistent PostgreSQL `DATABASE_URL`, a 64-hex-character `TOTP_ENCRYPTION_KEY`, `NEXT_PUBLIC_SERVER_URL`, and durable image storage. S3-compatible storage is supported for images through the `S3_*` settings in `.env.example`. SEO tools link to `sitemap.xml` and `robots.txt`. Google Search Console metrics appear after setting `GOOGLE_SEARCH_CONSOLE_SITE_URL` and `GOOGLE_SEARCH_CONSOLE_SERVICE_ACCOUNT_JSON`; the service account must have read access to that Search Console property. Keep private TDS uploads on a persistent private filesystem mount; do not expose that directory as a public static folder. The deployment must run a compatible Node.js version. The Payload SQLite database and uploaded files are local-development storage only.

Payload replaces Sanity as the website's CMS. The homepage's existing editorial composition and other fixed site sections remain template-managed; this is not a free-form page builder.
