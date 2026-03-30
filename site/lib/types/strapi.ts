// Types pour les requêtes Strapi
export interface StrapiQueryParams {
  populate?: string;
  'pagination[limit]'?: number;
  'pagination[start]'?: number;
  sort?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface StrapiFilterOperator {
  $eq?: string | number | boolean;
  $ne?: string | number | boolean;
  $lt?: number;
  $lte?: number;
  $gt?: number;
  $gte?: number;
  $contains?: string;
  $containsi?: string;
  $in?: (string | number)[];
  $notIn?: (string | number)[];
  $null?: boolean;
  $notNull?: boolean;
  $startsWith?: string;
  $endsWith?: string;
}

export type StrapiFilters = Record<string, string | number | boolean | StrapiFilterOperator>;

export interface StrapiMeta {
  pagination?: {
    page?: number;
    pageSize?: number;
    pageCount?: number;
    total?: number;
  };
}

export interface StrapiResponse<T> {
  data: T;
  meta?: StrapiMeta;
}

export interface StrapiCollectionResponse<T> {
  data: T[];
  meta?: StrapiMeta;
}

export interface StrapiMedia {
  id?: number;
  documentId?: string;
  url?: string;
  alternativeText?: string | null;
  name?: string;
  data?: {
    id?: number;
    attributes?: {
      url: string;
      alternativeText?: string | null;
      name?: string;
      width?: number;
      height?: number;
    };
  };
  attributes?: {
    url: string;
    alternativeText?: string | null;
    name?: string;
  };
}

export interface StrapiGlobalData {
  id?: number;
  documentId?: string;
  siteName?: string;
  logo?: StrapiMedia;
  favicon?: StrapiMedia;
  seoDescription?: string;
  [key: string]: unknown;
}

// Catégorie
export interface StrapiCategorie {
  id: number;
  documentId?: string;
  nom: string;
  slug: string;
  description?: string;
  couleur?: string;
}

// Catalogue
export interface StrapiCatalogue {
  id: number;
  documentId?: string;
  titre: string;
  slug: string;
  description?: string;
  image?: StrapiMedia;
  galerie?: StrapiMedia[];
  categorie?: StrapiCategorie;
  dateEvenement?: string;
  lieu?: string;
  capacite?: number;
  prix?: number;
  contenuRiche?: unknown;
  publishedAt?: string;
}

// Page
export interface StrapiPage {
  id: number;
  documentId?: string;
  titre: string;
  slug: string;
  contenu?: unknown;
  seoTitre?: string;
  seoDescription?: string;
  image?: StrapiMedia;
}
