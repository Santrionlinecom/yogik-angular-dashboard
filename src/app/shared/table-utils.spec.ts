import { queryRows } from './table-utils';

interface Row {
  name: string;
  qty: number;
}

const rows: Row[] = [
  { name: 'Malang', qty: 30 },
  { name: 'Batu', qty: 5 },
  { name: 'Surabaya', qty: 120 },
  { name: 'Kediri', qty: 42 },
  { name: 'Blitar', qty: 9 },
];

describe('queryRows', () => {
  it('mencari tanpa peduli huruf besar/kecil', () => {
    const r = queryRows(rows, { q: 'BAT', sortKey: null, dir: 'asc', page: 1, size: 10 });
    expect(r.rows.map((x) => x.name)).toEqual(['Batu']);
    expect(r.total).toBe(1);
  });

  it('mengurutkan angka secara numerik, naik dan turun', () => {
    const asc = queryRows(rows, { q: '', sortKey: 'qty', dir: 'asc', page: 1, size: 10 });
    expect(asc.rows.map((x) => x.qty)).toEqual([5, 9, 30, 42, 120]);
    const desc = queryRows(rows, { q: '', sortKey: 'qty', dir: 'desc', page: 1, size: 10 });
    expect(desc.rows[0].qty).toBe(120);
  });

  it('memotong per halaman dan menjepit nomor halaman', () => {
    const p2 = queryRows(rows, { q: '', sortKey: 'name', dir: 'asc', page: 2, size: 2 });
    expect(p2.pages).toBe(3);
    expect(p2.rows.map((x) => x.name)).toEqual(['Kediri', 'Malang']);
    const tooFar = queryRows(rows, { q: '', sortKey: null, dir: 'asc', page: 99, size: 2 });
    expect(tooFar.page).toBe(3);
  });

  it('tetap punya 1 halaman saat hasil kosong', () => {
    const r = queryRows(rows, { q: 'tidak-ada', sortKey: null, dir: 'asc', page: 1, size: 2 });
    expect(r).toEqual({ rows: [], total: 0, pages: 1, page: 1 });
  });
});
