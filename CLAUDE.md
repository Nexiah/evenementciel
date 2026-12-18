# CLAUDE.md — Événement Ciel (refonte evenementciel.net)

Contexte et règles du projet, pour Claude Code. Lire aussi `README.md`.

## Le métier en bref
- Événement Ciel propose des ateliers et animations à la demande pour des **EHPAD, résidences autonomie, mairies/collectivités et entreprises**.
- Le visiteur choisit un atelier et envoie une **demande** avec une date souhaitée. Ce n'est **pas** une réservation sur calendrier : le client appelle ensuite ses prestataires, puis confirme.
- **Aucun paiement en ligne** : le règlement se fait après l'atelier. Ne pas ajouter de Stripe ni de panier.
- Les prestataires sont gérés dans le CRM du client, pas sur le site.
- V2 prévue : **espace client** (connexion d'un établissement, suivi de ses demandes, historique).

## Dépôt et environnements
- Dépôt : `Nexiah/evenementciel`, branche `main`. L'ancienne version du site (`cms/` + `site/`) est sauvegardée dans la branche `ancienne-version` : ne pas la supprimer.
- Copie locale : `~/Projets/evenementciel` (Mac). Ne pas confondre avec `~/Projects`, qui est le dépôt `Nexiah_website` (le site de Nexiah, sans rapport avec ce projet).
- **Site de test** en ligne sur le VPS de Nexiah via **Coolify** (voir « Déploiement »). Il est protégé par un mot de passe et marqué `noindex`.
- Production : pas encore en ligne. Le domaine `evenementciel.net` appartient au client et pointe toujours vers l'ancien site.

## Structure
- `backend/` : Strapi 5 (TypeScript). SQLite en local (`.tmp/data.db`), PostgreSQL en prod (pilote `pg` installé).
- `frontend/` : Next.js 16 (App Router, `cacheComponents` + `partialPrefetching` activés) et Tailwind 4.
  - **Next 16 a des changements importants** : lire `frontend/AGENTS.md` et la doc dans `frontend/node_modules/next/dist/docs/` avant d'écrire du code Next.

## Lancer en local
```bash
cd backend && npm run develop     # http://localhost:1337/admin
cd frontend && npm run dev        # http://localhost:3000
```
- `backend/.env` : copier `.env.example` et remplacer chaque `tobemodified` par une valeur aléatoire (`openssl rand -hex 24`).
- `frontend/.env.local` : copier `.env.example`, les valeurs par défaut suffisent en local.
- Vérifications avant de livrer : `npm run build` dans chaque dossier, et `npm run lint` dans `frontend`.
- L'avertissement d'hydratation sur `<body>` (`cz-shortcut-listen`, ajouté par l'extension ColorZilla) est neutralisé par `suppressHydrationWarning` sur `<body>` dans `layout.tsx`.

## Back-end (Strapi)
- Types : `atelier`, `theme`, `public-cible`, `demande`, `etablissement`, et le composant `atelier.element-liste`.
- Les noms de champs sont **en français, en camelCase** (`dateSouhaitee`, `nomEtablissement`…). Garder cette convention.
- Routes publiques **restreintes** (`only: [...]` dans `routes/*.ts`) : lecture seule pour atelier, thème et public, `create` seul pour demande. Rien de public pour établissement.
- Permissions du rôle Public : déclarées dans `src/bootstrap/permissions.ts`. Pour exposer une nouvelle action, l'ajouter là, ne pas compter sur un réglage fait à la main dans l'admin.
- `POST /api/demandes` passe par un contrôleur personnalisé (`api/demande/controllers/demande.ts`) qui filtre, valide et gère un champ piège `siteWeb`. Le statut, les notes internes et le prestataire ne sont **jamais** modifiables depuis le site.
- La logique métier est dans le service (`api/demande/services/demande.ts`) : référence `D-AAAA-NNNN`, établissement retrouvé ou créé, emails via SMTP (journalisés si `SMTP_HOST` est vide).
- Données de démo : `src/bootstrap/seed.ts`, créées seulement si la base n'a aucun thème (`SEED_DEMO=false` pour désactiver).
- Champs `uid` (slug) : le Document Service ne les génère pas, il faut les fournir à la création par code.

## Front (Next.js)
- Les données passent par `src/lib/strapi.ts` : fonctions avec `'use cache'`, `cacheLife('minutes')` et `cacheTag('contenu')`. Le webhook Strapi → `/api/revalidate` invalide le tag.
- Ce qui lit `searchParams`, `params` ou `usePathname()` doit être **dans un `<Suspense>`**, sinon le build échoue (cacheComponents).
- Pas de `new Date()` ni d'autre valeur dépendant de l'heure dans un composant serveur prérendu.
- Les formulaires utilisent des Server Actions avec `useActionState` (voir `app/ateliers/[slug]/`).
- Les filtres du catalogue sont dans l'URL (`?public=…&theme=…`) et s'affichent en **listes déroulantes** (demande du client).
- Les infos du site (coordonnées, chiffres clés) sont dans `src/lib/site.ts`.
- Le build **interroge Strapi** : `STRAPI_URL` doit pointer vers un Strapi joignable au moment du build, sinon `ECONNREFUSED 127.0.0.1:1337`.
- `noindex` ajouté pour le site de test : **à désactiver pour la mise en production**, sinon le site du client n'apparaîtra pas sur Google.

## Déploiement (Coolify, site de test)
- Trois ressources dans un projet Coolify : **PostgreSQL**, **Strapi** (Base Directory `/backend`, port `1337`), **site Next.js** (Base Directory `/frontend`, port `3000`).
- Build pack : **Railpack** (Nixpacks est déprécié dans Coolify). `RAILPACK_NODE_VERSION=22` sur les deux applications : sans elle, Railpack peut choisir une mauvaise version de Node d'après le champ `engines`.
- Ordre de déploiement : PostgreSQL, puis Strapi (créer le compte admin), puis le site.
- Variables Strapi : `NODE_ENV=production` (Runtime uniquement, **pas** au build, sinon les devDependencies comme TypeScript ne sont pas installées), `HOST=0.0.0.0`, `PORT=1337`, `DATABASE_CLIENT=postgres`, `DATABASE_URL` (URL **interne** de la base), `DATABASE_SSL=false`, `APP_KEYS` (4 valeurs séparées par des virgules), `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY`. Toutes en **Runtime**.
- Variables du site : `STRAPI_URL` et `NEXT_PUBLIC_SITE_URL` en **Buildtime ET Runtime**, `REVALIDATE_SECRET` en Runtime.
- Volume persistant Strapi : `/app/public/uploads` (photos), tant que les photos ne sont pas stockées sur S3.
- Mot de passe du site de test : réglage **HTTP Basic Authentication** de l'application du site dans Coolify. Ne **jamais** le mettre sur Strapi, sinon le site ne peut plus lire l'API.
- Pièges rencontrés :
  - Le collage des variables en multiligne a enregistré `NOM=valeur` comme valeur (ex. `HOST` = `HOST=0.0.0.0`). Après un collage en bloc, vérifier chaque valeur en vue normale, ainsi que les cases Runtime/Buildtime.
  - « no available server » = Traefik ne trouve pas le conteneur : Strapi plante au démarrage, regarder l'onglet Logs de l'application.
  - Le navigateur pré-remplit les champs identifiant/mot de passe de Coolify avec d'anciennes saisies : vérifier avant d'enregistrer.

## Design
- Source : canvas Claude Design « Événement Ciel — refonte du site », dans le projet claude.ai « Site Evenementciel ».
- **Tout le thème est dans `frontend/src/app/globals.css`** (bloc `@theme` et `@utility`) : couleurs (`marque` #075690, `soleil` #F5B82E, `ciel`, `nuage`, `encre`, `texte`, `discret`), polices, arrondis. Ne pas coder de couleurs en dur dans les composants quand un token existe.
- Classes utilitaires maison : `conteneur`, `btn-principal`, `btn-secondaire`, `btn-soleil`, `champ`, `libelle`, `titre-section`.
- Polices auto-hébergées (`@fontsource`) : Bricolage Grotesque pour les titres, Atkinson Hyperlegible pour le texte. **Pas de Google Fonts** (RGPD).
- Couleurs des tags de thème : stockées dans Strapi (`couleurFond`, `couleurTexte`).

## Accessibilité (public senior et personnel d'EHPAD)
- Texte de base 18 px. Contrastes AA minimum. Cibles cliquables ≥ 44 px.
- Libellés toujours visibles au-dessus des champs. Focus visible (contour jaune).
- Vrais `<button>`, `<a>` et `<label>`. `aria-hidden` sur les icônes décoratives.

## Langue
Le site, les libellés de l'admin, les messages d'erreur et les commentaires du code sont en **français**.

## Offre commerciale (en cours)
- Proposition rédigée dans le projet claude.ai (doc « Proposition commerciale — Refonte du site Événement Ciel »), pas encore envoyée.
- Hébergement et maintenance, deux options présentées au client :
  - **Formule A, Essentiel** : 49 € HT/mois, hébergement sur le VPS de Nexiah, sauvegardes, mises à jour, surveillance, intervention sous 48 h ouvrées.
  - **Formule B** : 39 € HT/mois de maintenance, serveur et sauvegardes au nom du client (environ 8 à 10 € HT/mois payés directement aux fournisseurs).
- Engagement 12 mois puis mois par mois, clause de réversibilité. Prix de la création et délais encore à compléter.

## Reste à faire (V1)
- [x] Mise en place du dépôt, lancement en local.
- [x] Site de test en ligne sur Coolify, protégé par mot de passe et `noindex`.
- [ ] Sauvegardes : sauvegardes planifiées de PostgreSQL vers un stockage S3 dans Coolify (quotidiennes, 30 jours), chez un autre fournisseur que le VPS.
- [ ] Photos : stocker les uploads Strapi directement sur S3 (provider d'upload S3) au lieu du volume local.
- [ ] Pages et sections éditables dans Strapi (accueil, À propos, Offres pack, infos du site, témoignages) : privilégier des pages à structure fixe, plus simples pour le client.
- [ ] Formulaire de contact (conseil, demande de catalogue PDF) : page `/contact`, avec envoi vers Strapi.
- [ ] Contenus des pages À propos, Offres pack, mentions légales, confidentialité (textes du client).
- [ ] Témoignages : passer de textes en dur à un type Strapi.
- [ ] Photos des ateliers (dans l'admin Strapi).
- [ ] Coordonnées réelles dans `src/lib/site.ts`.
- [ ] `sitemap.xml` et `robots.txt` côté front.
- [ ] Webhook CRM du client et webhook de revalidation.
- [ ] Mise en production sur `evenementciel.net` : retirer le `noindex` et le mot de passe, configurer le SMTP, basculer les DNS (enregistrements A/AAAA/CNAME du site uniquement, ne pas toucher aux MX/SPF/DKIM des emails du client), mentionner l'hébergeur dans les mentions légales.

## V2 (plus tard)
Espace client : comptes Users & Permissions rattachés à un `etablissement`, routes authentifiées qui ne renvoient que les demandes de l'établissement de l'utilisateur.

## Historique
- **8 novembre 2026** : modèle Strapi, front Next.js (accueil, catalogue, fiche atelier avec formulaire), données de démo.
- **17 décembre 2026** : nouvelle version poussée sur `main` (ancienne version dans `ancienne-version`), site lancé en local, correctif d'hydratation sur `<body>`.
- **18 décembre 2026** : pilote `pg` ajouté, site de test déployé sur Coolify (Railpack, PostgreSQL), protégé par mot de passe et `noindex`. Comparatif d'hébergement et proposition commerciale rédigés.
