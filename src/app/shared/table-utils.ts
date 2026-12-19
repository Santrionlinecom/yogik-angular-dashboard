export type SortDir = 'asc' | 'desc';

export interface TableQuery<T> {
  q: string;
  sortKey: keyof T | null;
  dir: SortDir;
  page: number; // mulai dari 1
  size: number;
}

export interface TablePage<T> {
  rows: T[];
  total: number;
  pages: number;
  page: number;
}

/** Cari (semua kolom teks/angka), urutkan, lalu potong per halaman. Fungsi murni agar mudah diuji. */
export function queryRows<T extends object>(all: readonly T[], query: TableQuery<T>): TablePage<T> {
  const needle = query.q.trim().toLowerCase();
  let rows = needle
    ? all.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(needle)))
    : [...all];
  if (query.sortKey) {
    const k = query.sortKey;
    const sign = query.dir === 'asc' ? 1 : -1;
    rows = rows.sort((a, b) => {
      const x = a[k];
      const y = b[k];
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
      return String(x).localeCompare(String(y), 'id') * sign;
    });
  }
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / query.size));
  const page = Math.min(Math.max(1, query.page), pages);
  return { rows: rows.slice((page - 1) * query.size, page * query.size), total, pages, page };
}
