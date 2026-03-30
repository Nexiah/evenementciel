import type { Metadata } from 'next';
import { getCollection } from '@/lib/strapi';
import type { StrapiPage } from '@/lib/types/strapi';

export const metadata: Metadata = {
  title: 'À propos',
  description: 'En savoir plus sur Evenementciel.',
};

export default async function AProposPage() {
  const pageData = await getCollection<StrapiPage>('pages', {
    populate: '*',
    filters: { slug: { $eq: 'a-propos' } },
  }).catch(() => null);

  const page = pageData?.data?.[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight">
        {page?.titre || 'À propos'}
      </h1>
      {page?.contenu && (
        <div className="prose mt-8 max-w-none">
          {/* Rendu du contenu rich text à implémenter */}
        </div>
      )}
    </div>
  );
}
