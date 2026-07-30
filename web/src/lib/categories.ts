export type AncestorId = {
  id: string;
  level: number;
  name: string;
  path: string;
};

export type Category = {
  _id: string;
  name: string;
  root: boolean;
  hide: boolean;
  active: boolean;
  path: string;
  image: string;
  icon: string;
  productsCount: number;
  description: string;
  descriptionTitle: string;
  title: string;
  seo_text: string;
  sort: number;
  parent: string | null;
  ancestorIds: AncestorId[];
  children: Category[];
};

export type GetCategoriesResponse = {
  categories: Category[];
  total: number;
};

// basePath is "/help-center" (see next.config.ts). Client fetches are not
// basePath-prefixed automatically, so the route is constructed explicitly.
const CATEGORIES_ENDPOINT = "/help-center/api/categories";

const cache = new Map<string, Promise<GetCategoriesResponse>>();

export function fetchCategoriesTree(locale: string): Promise<GetCategoriesResponse> {
  const cached = cache.get(locale);
  if (cached) return cached;

  const req = fetch(`${CATEGORIES_ENDPOINT}?locale=${encodeURIComponent(locale)}`)
    .then((res) => {
      if (!res.ok) throw new Error(`Categories request failed: ${res.status}`);
      return res.json() as Promise<GetCategoriesResponse>;
    })
    .catch((err) => {
      cache.delete(locale);
      throw err;
    });
  cache.set(locale, req);
  return req;
}
