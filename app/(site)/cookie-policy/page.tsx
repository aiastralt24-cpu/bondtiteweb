import { withSeo } from "@/lib/seo";
import type { Metadata } from 'next';
import { PolicyPage } from '@/components/policy-page';
import { policies } from '@/lib/policies';
import { withCMSSeo } from '@/lib/cms-seo';
const baseMetadata:Metadata=withSeo({title:policies['cookie-policy'].title+' | Bondtite',description:policies['cookie-policy'].summary,alternates:{canonical:'/cookie-policy'}});
export async function generateMetadata():Promise<Metadata>{return withCMSSeo('/cookie-policy',baseMetadata);}
export default function Page(){return <PolicyPage slug="cookie-policy"/>;}
