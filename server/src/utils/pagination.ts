export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function toPageMeta(page: number, limit: number, total: number): PageMeta {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

export function offsetFor(page: number, limit: number): number {
  return (page - 1) * limit;
}
