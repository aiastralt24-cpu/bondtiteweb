import { withSeo } from "@/lib/seo";
import type { Metadata } from 'next';
import { PolicyPage } from '@/components/policy-page';
import { policies } from '@/lib/policies';
import { withCMSSeo } from '@/lib/cms-seo';
const baseMetadata:Metadata=withSeo({title:policies['terms-and-conditions'].title+' | Bondtite',description:policies['terms-and-conditions'].summary,alternates:{canonical:'/terms-and-conditions'}});
export async function generateMetadata():Promise<Metadata>{return withCMSSeo('/terms-and-conditions',baseMetadata);}
export default function Page(){return <PolicyPage slug="terms-and-conditions"/>;}
