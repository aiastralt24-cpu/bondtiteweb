import type { MetadataRoute } from "next";
import { catalogProducts, getProductPath, productCategories } from "@/lib/products";
import { baseUrl, siteApplications, siteResources } from "@/lib/site";
import { getCMSProducts } from "@/lib/cms-products";
import { getCMS } from "@/cms";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/campaign", "/products", "/applications", "/resources", "/about", "/contact", "/become-a-dealer", "/product-advisor", "/privacy-policy", "/cookie-policy", "/terms-and-conditions"];
  const categoryRoutes = productCategories.map((category) => `/products/${category.slug}`);
  const products = await getCMSProducts();
  const productRoutes = products.map((product) => getProductPath(product));
  const applicationRoutes = siteApplications.map((application) => `/applications/${application.slug}`);
  const resourceRoutes = siteResources.map((resource) => `/resources/${resource.slug}`);

  let cmsRoutes: string[] = [];
  try {
    const payload = await getCMS();
    const [solutions, pages] = await Promise.all([
      payload.find({ collection: "solutions", where: { _status: { equals: "published" } }, limit: 1000, overrideAccess: false }),
      payload.find({ collection: "page-seo", where: { includeInSitemap: { equals: true }, noIndex: { not_equals: true } }, limit: 1000, overrideAccess: false }),
    ]);
    cmsRoutes = [...solutions.docs.map((item) => `/solutions/${item.slug}`), ...pages.docs.map((item) => item.path)];
  } catch {
    cmsRoutes = [];
  }

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...applicationRoutes,
    ...resourceRoutes,
    "/solutions",
    ...cmsRoutes,
  ].map((route) => ({
    url: `${baseUrl}${route}`
  }));
}
