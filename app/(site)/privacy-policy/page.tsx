import { withSeo } from "@/lib/seo";
import type { Metadata } from 'next';
import { PolicyPage } from '@/components/policy-page';
import { policies } from '@/lib/policies';
import { withCMSSeo } from '@/lib/cms-seo';
const baseMetadata:Metadata=withSeo({title:policies['privacy-policy'].title+' | Bondtite',description:policies['privacy-policy'].summary,alternates:{canonical:'/privacy-policy'}});
export async function generateMetadata():Promise<Metadata>{return withCMSSeo('/privacy-policy',baseMetadata);}
export default function Page(){return <PolicyPage slug="privacy-policy"/>;}
