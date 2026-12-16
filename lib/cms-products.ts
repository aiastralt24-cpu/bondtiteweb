import { getCMS } from "@/cms";
import { catalogProducts, productCategories, type CatalogProduct } from "@/lib/products";

type CMSProduct = Record<string, any>;
export type CMSCatalogProduct = CatalogProduct & { cmsTdsPath?: string };

const strings = (items: unknown): string[] => Array.isArray(items)
  ? items.map((item) => typeof item === "string" ? item : typeof item?.value === "string" ? item.value : "").filter(Boolean)
  : [];

const uploadURL = (item: unknown): string | undefined =>
  item && typeof item === "object" && "url" in item && typeof item.url === "string" ? item.url : undefined;

function mapProduct(doc: CMSProduct): CMSCatalogProduct | undefined {
  const slug = typeof doc.slug === "string" ? doc.slug : "";
  const categorySlug = typeof doc.range === "string" ? doc.range : "";
  const category = productCategories.find((entry) => entry.slug === categorySlug);
  if (!slug || !category) return undefined;

  const base = catalogProducts.find((item) => item.slug === slug);
  const substrates = strings(doc.substrates);
  const gallery = Array.isArray(doc.gallery) ? doc.gallery.map((image: CMSProduct) => ({
    src: uploadURL(image.image) || image.imagePath,
    alt: image.altText,
    label: image.label,
  })).filter((image: { src?: string; alt: string; label: string }) => Boolean(image.src && image.alt && image.label)) : [];
  const image = uploadURL(doc.image) || doc.imagePath || base?.image;
  if (!image) return undefined;

  return {
    ...(base ?? {} as CatalogProduct),
    id: slug,
    slug,
    categorySlug: category.slug,
    category: category.shortLabel,
    name: doc.name,
    label: String(doc.name).replace(/^BONDTITE\s+/i, "").replace(/^Bondtite\s+/i, ""),
    chemistry: doc.chemistry || base?.chemistry || category.shortLabel,
    meta: doc.positioning || base?.meta || category.shortLabel,
    image,
    imageAlt: doc.imageAlt || doc.image?.altText || base?.imageAlt || `${doc.name} product image`,
    ...(gallery.length ? { galleryImages: gallery } : base?.galleryImages ? { galleryImages: base.galleryImages } : {}),
    reason: doc.description,
    productSummary: doc.description,
    bestFor: substrates.slice(0, 3),
    sourceUrl: doc.sourceUrl || base?.sourceUrl || "",
    substrates: substrates.length ? substrates : base?.substrates ?? [],
    condition: doc.condition || base?.condition || "See product details",
    cure: doc.cure || base?.cure || "Refer to the product TDS",
    openTime: doc.openTime || base?.openTime || "See product details",
    settingTime: doc.setTime || base?.settingTime,
    limitations: strings(doc.limitations).length ? strings(doc.limitations) : base?.limitations ?? [],
    clampTime: doc.clampTime || base?.clampTime || "See product details",
    waterRating: doc.waterResistance || base?.waterRating || "Refer to the product TDS",
    packTypes: doc.packSizes || base?.packTypes || "See product details",
    rank: Number.isFinite(doc.sortOrder) ? doc.sortOrder : base?.rank ?? 100,
    applications: strings(doc.applications).length ? strings(doc.applications) : base?.applications ?? [],
    steps: strings(doc.steps).length ? strings(doc.steps) : base?.steps ?? [],
    features: strings(doc.features).length ? strings(doc.features) : base?.features ?? [],
    shelfLife: doc.shelfLife || base?.shelfLife,
    storage: doc.storage || base?.storage,
    faqs: Array.isArray(doc.faqs) && doc.faqs.length ? doc.faqs : base?.faqs ?? [],
    ...(doc.hasTds || typeof doc.technicalDataSheetPath === "string" || Boolean(doc.technicalDataSheet) ? { cmsTdsPath: doc.technicalDataSheetPath || "payload" } : {}),
  };
}

export async function getCMSProducts(): Promise<CMSCatalogProduct[]> {
  try {
    const payload = await getCMS();
    const result = await payload.find({
      collection: "products",
      where: { _status: { equals: "published" } },
      limit: 1000,
      pagination: false,
      depth: 1,
      sort: "sortOrder",
      overrideAccess: false,
    });
    const altRecords = await payload.find({ collection: "static-media", limit: 1000, pagination: false, overrideAccess: false });
    const altByPath = new Map(altRecords.docs.map((item) => [item.assetPath, item.decorative ? "" : item.altText || ""]));
    const products = result.docs.map((doc) => mapProduct(doc as CMSProduct)).filter((product): product is CMSCatalogProduct => Boolean(product)).map((product) => ({
      ...product,
      imageAlt: altByPath.has(product.image) ? altByPath.get(product.image)! : product.imageAlt,
      galleryImages: product.galleryImages?.map((image) => ({ ...image, alt: altByPath.has(image.src) ? altByPath.get(image.src)! : image.alt })),
    }));
    return products.length ? products : catalogProducts;
  } catch {
    return catalogProducts;
  }
}

export async function getCMSProduct(categorySlug: string, slug: string): Promise<CMSCatalogProduct | undefined> {
  const products = await getCMSProducts();
  return products.find((product) => product.categorySlug === categorySlug && product.slug === slug);
}

export async function getCMSProductsByCategory(categorySlug: string): Promise<CatalogProduct[]> {
  const products = await getCMSProducts();
  return products.filter((product) => product.categorySlug === categorySlug);
}

export async function getCmsTds(slug: string): Promise<{ filename?: string; url?: string } | undefined> {
  const product = (await getCMSProducts()).find((entry) => entry.slug === slug);
  if (!product?.cmsTdsPath) return undefined;
  try {
    const payload = await getCMS();
    const result = await payload.find({ collection: "products", where: { slug: { equals: slug } }, limit: 1, depth: 1, overrideAccess: true });
    const doc = result.docs[0] as CMSProduct | undefined;
    const file = doc?.technicalDataSheet as CMSProduct | undefined;
    return file?.filename ? { filename: file.filename } : { filename: product.cmsTdsPath };
  } catch {
    return { filename: product.cmsTdsPath };
  }
}

