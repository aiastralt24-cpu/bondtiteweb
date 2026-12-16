import { getPayload } from "payload";
import config from "../payload.config";
import { catalogProducts } from "../lib/products";
import { tdsDocuments } from "../lib/documents";
import { siteApplications, siteResources } from "../lib/site";

const payload = await getPayload({ config });
let created = 0;
let skipped = 0;

for (const product of catalogProducts) {
  const existing = await payload.find({ collection: "products", where: { slug: { equals: product.slug } }, limit: 1, overrideAccess: true });
  if (existing.docs.length) {
    skipped += 1;
    continue;
  }

  await payload.create({
    collection: "products",
    overrideAccess: true,
    draft: false,
    data: {
      name: product.name,
      slug: product.slug,
      range: product.categorySlug,
      chemistry: product.chemistry,
      positioning: product.meta,
      description: product.productSummary,
      imagePath: product.image,
      imageAlt: product.imageAlt,
      gallery: product.galleryImages?.map((image) => ({ imagePath: image.src, altText: image.alt, label: image.label })) ?? [],
      applications: product.applications.map((value) => ({ value })),
      environments: product.condition ? [{ value: product.condition }] : [],
      substrates: product.substrates.map((value) => ({ value })),
      features: product.features.map((value) => ({ value })),
      limitations: product.limitations.map((value) => ({ value })),
      steps: product.steps.map((value) => ({ value })),
      packSizes: product.packTypes,
      condition: product.condition,
      cure: product.cure,
      setTime: product.settingTime,
      openTime: product.openTime,
      clampTime: product.clampTime,
      waterResistance: product.waterRating,
      shelfLife: product.shelfLife,
      storage: product.storage,
      technicalDataSheetPath: tdsDocuments[product.slug]?.file,
      faqs: product.faqs,
      sortOrder: product.rank,
      sourceUrl: product.sourceUrl,
      sourceNote: "Imported from Bondtite website catalogue. Verify technical claims against the current Astral TDS before publishing changes.",
      _status: "published",
    },
  });
  created += 1;
}

console.log(`Bondtite CMS seed finished: ${created} products added, ${skipped} existing products kept.`);

const pagePaths = new Set([
  "/", "/campaign", "/products", "/applications", "/resources", "/about", "/contact",
  "/become-a-dealer", "/product-advisor", "/privacy-policy", "/cookie-policy", "/terms-and-conditions",
  "/solutions",
  ...catalogProducts.map((product) => `/products/${product.categorySlug}/${product.slug}`),
  ...catalogProducts.map((product) => `/products/${product.categorySlug}`),
  ...siteApplications.map((item) => `/applications/${item.slug}`),
  ...siteResources.map((item) => `/resources/${item.slug}`),
]);

let seoCreated = 0;
for (const path of pagePaths) {
  const existing = await payload.find({ collection: "page-seo", where: { path: { equals: path } }, limit: 1, overrideAccess: true });
  if (existing.docs.length) continue;
  await payload.create({ collection: "page-seo", overrideAccess: true, data: { path, includeInSitemap: true } });
  seoCreated += 1;
}
console.log(`Bondtite CMS SEO routes registered: ${seoCreated} added, ${pagePaths.size - seoCreated} existing.`);
process.exit(0);
