import Link from 'next/link';
import Image from 'next/image';
import { formatImageUrl } from '@/lib/strapi';
import type { StrapiCatalogue } from '@/lib/types/strapi';

export function CatalogueCard({ item }: { item: StrapiCatalogue }) {
  const imageUrl = formatImageUrl(item.image);

  return (
    <Link
      href={`/catalogue/${item.slug}`}
      className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.titre}
            fill
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            Pas d'image
          </div>
        )}
      </div>
      <div className="p-4">
        {item.categorie && (
          <span className="text-xs font-medium text-muted-foreground">
            {item.categorie.nom}
          </span>
        )}
        <h3 className="mt-1 font-semibold leading-tight group-hover:text-primary transition-colors">
          {item.titre}
        </h3>
        {item.lieu && (
          <p className="mt-1 text-sm text-muted-foreground">📍 {item.lieu}</p>
        )}
        {item.prix && (
          <p className="mt-2 text-sm font-medium">{item.prix} €</p>
        )}
      </div>
    </Link>
  );
}
