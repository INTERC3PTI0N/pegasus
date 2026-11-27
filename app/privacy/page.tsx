import type { Metadata } from 'next';
import LegalPage from '@/components/LegalPage';
import { getContent } from '@/lib/cms';

export async function generateMetadata(): Promise<Metadata> {
  const c = (await getContent())['legal.privacy'];
  return { title: c.seoTitle, description: c.seoDescription };
}

export default async function PrivacyPage() {
  return <LegalPage c={(await getContent())['legal.privacy']} />;
}
