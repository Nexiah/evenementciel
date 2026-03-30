import {
  StrapiQueryParams,
  StrapiFilters,
  StrapiMeta,
  StrapiResponse,
  StrapiCollectionResponse,
  StrapiGlobalData,
  StrapiMedia,
} from './types/strapi';

const STRAPI_API_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL || 'http://localhost:1337';

export function getStrapiURL(path: string): string {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${STRAPI_API_URL}/api/${cleanPath}`;
}

function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.includes('{{') && trimmed.includes('}}')) return false;
  if (trimmed.startsWith('data:')) {
    const match = /^data:image\/[^;]+;base64,(.+)$/.exec(trimmed);
    if (!match || !match[1] || match[1].length < 10) return false;
  }
  return trimmed.length > 0;
}

export function formatImageUrl(
  url: string | null | undefined | StrapiMedia,
  fallback?: string
): string {
  if (url && typeof url === 'object') {
    if (url.data?.attributes?.url) url = url.data.attributes.url;
    else if (url.attributes?.url) url = url.attributes.url;
    else if (url.url) url = url.url;
    else url = null;
  }

  if (!url || typeof url !== 'string') return fallback || '';
  if (!isValidImageUrl(url)) return fallback || '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${STRAPI_API_URL}${url}`;
  return `${STRAPI_API_URL}/${url}`;
}

export async function fetchStrapi<T>(
  path: string,
  params?: StrapiQueryParams
): Promise<T | null> {
  try {
    let url = getStrapiURL(path);

    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) url += `?${queryString}`;
    }

    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      if ([400, 403, 404].includes(response.status)) return null;
      throw new Error(`Strapi API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error && error.message.includes('fetch')) return null;
    throw error;
  }
}

export async function getCollection<T>(
  collection: string,
  options?: {
    populate?: string;
    limit?: number;
    sort?: string;
    filters?: StrapiFilters;
  }
): Promise<StrapiCollectionResponse<T> | null> {
  const params: StrapiQueryParams = {};

  if (options?.populate) params.populate = options.populate;
  if (options?.limit) params['pagination[limit]'] = options.limit;
  if (options?.sort) params.sort = options.sort;

  if (options?.filters) {
    Object.entries(options.filters).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        Object.entries(value).forEach(([operator, opValue]) => {
          params[`filters[${key}][${operator}]`] = opValue as string;
        });
      } else {
        params[`filters[${key}]`] = value as string;
      }
    });
  }

  return fetchStrapi<StrapiCollectionResponse<T>>(`/${collection}`, params);
}

export async function getItem<T>(
  collection: string,
  id: string | number,
  populate: string = '*'
) {
  return fetchStrapi<{ data: T }>(`/${collection}/${id}`, { populate });
}

export async function getGlobal(): Promise<StrapiGlobalData | null> {
  const response = await fetchStrapi<StrapiResponse<StrapiGlobalData>>('/global', {
    populate: '*',
  });
  if (!response?.data) return null;

  const data = response.data;
  if (data.attributes && typeof data.attributes === 'object') {
    return { ...data.attributes, id: data.id, documentId: data.documentId } as StrapiGlobalData;
  }
  return data as StrapiGlobalData;
}

export async function getHomePage() {
  const url = getStrapiURL('/home-page');
  const fullUrl = `${url}?populate[sections][populate]=*&populate[heroImage]=*`;

  const response = await fetch(fullUrl, {
    headers: { 'Content-Type': 'application/json' },
    next: { revalidate: 60 },
  }).catch(() => null);

  if (!response?.ok) return null;

  const data = await response.json().catch(() => null);
  if (!data?.data) return null;

  const responseData = data.data;
  if (responseData.attributes && typeof responseData.attributes === 'object') {
    return { ...responseData.attributes, id: responseData.id, documentId: responseData.documentId };
  }
  return responseData;
}
