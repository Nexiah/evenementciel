import { getHomePage } from '@/lib/strapi';

export default async function HomePage() {
  const homePage = await getHomePage().catch(() => null);

  return (
    <div>
      <section className="flex min-h-[80vh] flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          {homePage?.heroTitre || 'Bienvenue sur Evenementciel'}
        </h1>
        {homePage?.heroSousTitre && (
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
            {homePage.heroSousTitre}
          </p>
        )}
        {homePage?.heroCTA && (
          <a
            href={homePage.heroLien || '/catalogue'}
            className="mt-8 inline-flex items-center rounded-md bg-primary px-6 py-3 text-primary-foreground font-medium hover:opacity-90 transition-opacity"
          >
            {homePage.heroCTA}
          </a>
        )}
      </section>
    </div>
  );
}
