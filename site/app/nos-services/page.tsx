import type { Metadata } from 'next';
import { getCollection } from '@/lib/strapi';
import type { StrapiPage } from '@/lib/types/strapi';

export const metadata: Metadata = {
  title: 'Nos Services',
  description: 'Découvrez nos services événementiels.',
};

export default async function NosServicesPage() {
  const pageData = await getCollection<StrapiPage>('pages', {
    populate: '*',
    filters: { slug: { $eq: 'nos-services' } },
  }).catch(() => null);

  const page = pageData?.data?.[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight">
        {page?.titre || 'Nos Services'}
      </h1>
      {page?.contenu && (
        <div className="prose mt-8 max-w-none">
          {/* Rendu du contenu rich text à implémenter */}
        </div>
      )}
    </div>
  );
}
