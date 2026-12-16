import { fallbackHomepageData } from "@/lib/fallback-data";
import type { HomepageData } from "@/lib/types";

export async function getHomepageData(): Promise<HomepageData> {
  return fallbackHomepageData;
}
