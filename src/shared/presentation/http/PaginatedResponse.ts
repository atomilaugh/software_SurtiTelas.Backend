export interface PaginationLinks {
  self: string;
  first: string;
  last: string;
  next?: string;
  prev?: string;
}

export interface PaginationMeta {
  totalRecords: number;
  page: number;
  limit: number;
  totalPages: number;
  links: PaginationLinks;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export function buildPaginationMeta(
  totalRecords: number,
  page: number,
  limit: number,
  baseUrl: string,
  queryParams: Record<string, string | undefined> = {}
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalRecords / limit));
  const safePage = Math.min(page, totalPages);

  const buildUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    params.set('page', String(targetPage));
    params.set('limit', String(limit));
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== '') params.set(key, value);
    });
    return `${baseUrl}?${params.toString()}`;
  };

  return {
    totalRecords,
    page: safePage,
    limit,
    totalPages,
    links: {
      self: buildUrl(safePage),
      first: buildUrl(1),
      last: buildUrl(totalPages),
      ...(safePage < totalPages ? { next: buildUrl(safePage + 1) } : {}),
      ...(safePage > 1 ? { prev: buildUrl(safePage - 1) } : {}),
    },
  };
}
