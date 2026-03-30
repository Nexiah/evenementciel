import type { Metadata } from 'next';
import { getCollection } from '@/lib/strapi';
import { CatalogueCard } from '@/components/catalogue/CatalogueCard';
import type { StrapiCatalogue, StrapiCategorie } from '@/lib/types/strapi';

export const metadata: Metadata = {
  title: 'Catalogue',
  description: 'Parcourez notre catalogue de prestations événementielles.',
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const params = await searchParams;

  const [cataloguesRes, categoriesRes] = await Promise.all([
    getCollection<StrapiCatalogue>('catalogues', {
      populate: 'image,categorie',
      sort: 'titre:asc',
      filters: params.categorie ? { 'categorie.slug': { $eq: params.categorie } } : undefined,
    }).catch(() => null),
    getCollection<StrapiCategorie>('categories', {
      sort: 'nom:asc',
    }).catch(() => null),
  ]);

  const catalogues = cataloguesRes?.data ?? [];
  const categories = categoriesRes?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Catalogue</h1>

      {/* Filtres par catégorie */}
      {categories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <a
            href="/catalogue"
            className="rounded-full border px-4 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
          >
            Tous
          </a>
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`/catalogue?categorie=${cat.slug}`}
              className="rounded-full border px-4 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
            >
              {cat.nom}
            </a>
          ))}
        </div>
      )}

      {/* Grille */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {catalogues.map((item) => (
          <CatalogueCard key={item.id} item={item} />
        ))}
      </div>

      {catalogues.length === 0 && (
        <p className="mt-10 text-center text-muted-foreground">
          Aucun élément dans le catalogue pour le moment.
        </p>
      )}
    </div>
  );
}
