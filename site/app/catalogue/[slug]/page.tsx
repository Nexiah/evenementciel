import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getCollection } from '@/lib/strapi';
import { formatImageUrl } from '@/lib/strapi';
import type { StrapiCatalogue } from '@/lib/types/strapi';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const res = await getCollection<StrapiCatalogue>('catalogues', {
    populate: '*',
    filters: { slug: { $eq: slug } },
  }).catch(() => null);

  const item = res?.data?.[0];
  if (!item) return { title: 'Non trouvé' };

  return {
    title: item.titre,
    description: item.lieu ?? undefined,
  };
}

export default async function CatalogueDetailPage({ params }: Props) {
  const { slug } = await params;

  const res = await getCollection<StrapiCatalogue>('catalogues', {
    populate: '*',
    filters: { slug: { $eq: slug } },
  }).catch(() => null);

  const item = res?.data?.[0];
  if (!item) notFound();

  const imageUrl = formatImageUrl(item.image);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      {imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden rounded-xl">
          <Image
            src={imageUrl}
            alt={item.titre}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}
      <div className="mt-8">
        <h1 className="text-4xl font-bold tracking-tight">{item.titre}</h1>
        {item.categorie && (
          <span className="mt-2 inline-block rounded-full bg-muted px-3 py-1 text-sm">
            {item.categorie.nom}
          </span>
        )}
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
          {item.lieu && <span>📍 {item.lieu}</span>}
          {item.dateEvenement && (
            <span>
              📅 {new Date(item.dateEvenement).toLocaleDateString('fr-FR')}
            </span>
          )}
          {item.prix && <span>💶 {item.prix} €</span>}
        </div>
        {item.description && (
          <div className="prose mt-8 max-w-none">
            <p>{item.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
