import { Kpi, Point, Shipment, ShipmentStatus, StockItem, User } from './models';

/** Akun demo yang ditampilkan di layar login. Semua fiktif. */
export const DEMO_ACCOUNTS = [
  { email: 'admin@contoh.test', password: 'demo123', note: 'Admin: bisa kelola pengguna' },
  { email: 'pemantau@contoh.test', password: 'demo123', note: 'Pemantau: hanya baca' },
];

const SEED_USERS: User[] = [
  { id: 1, name: 'Admin Demo', email: 'admin@contoh.test', role: 'admin', active: true, created_at: '2026-01-05' },
  { id: 2, name: 'Pemantau Demo', email: 'pemantau@contoh.test', role: 'viewer', active: true, created_at: '2026-02-11' },
  { id: 3, name: 'Operator Rak A', email: 'rak-a@contoh.test', role: 'operator', active: true, created_at: '2026-03-02' },
  { id: 4, name: 'Operator Rak B', email: 'rak-b@contoh.test', role: 'operator', active: true, created_at: '2026-03-18' },
  { id: 5, name: 'Petugas Bongkar Muat', email: 'bongkar@contoh.test', role: 'operator', active: false, created_at: '2026-04-07' },
  { id: 6, name: 'Supervisor Shift Malam', email: 'shift-malam@contoh.test', role: 'admin', active: true, created_at: '2026-05-21' },
];

const USERS_KEY = 'gc-demo-users';

/** Penyimpanan pengguna di localStorage (pengganti tabel `users` di database). */
export class UserStore {
  constructor(private readonly storage: Storage | null = typeof localStorage === 'undefined' ? null : localStorage) {}

  all(): User[] {
    const raw = this.storage?.getItem(USERS_KEY);
    if (!raw) return structuredClone(SEED_USERS);
    try {
      return JSON.parse(raw) as User[];
    } catch {
      return structuredClone(SEED_USERS);
    }
  }

  save(users: User[]): void {
    this.storage?.setItem(USERS_KEY, JSON.stringify(users));
  }

  reset(): User[] {
    this.storage?.removeItem(USERS_KEY);
    return this.all();
  }
}

/** PRNG kecil berbiji agar fixture selalu sama di setiap kunjungan. */
export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITIES = ['Malang', 'Surabaya', 'Batu', 'Kediri', 'Blitar', 'Pasuruan', 'Sidoarjo', 'Probolinggo', 'Jember', 'Madiun'];
const CATEGORIES = ['Alat tulis', 'Kemasan', 'Suku cadang', 'Bahan pokok', 'Elektronik kecil', 'Perlengkapan kebersihan'];
const STATUSES: ShipmentStatus[] = ['Diproses', 'Dikirim', 'Selesai', 'Tertunda'];

export function buildShipments(count = 57, seed = 2026): Shipment[] {
  const rnd = mulberry32(seed);
  const base = Date.UTC(2026, 11, 18);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base - Math.floor(rnd() * 21) * 86400000);
    return {
      code: `GC-${String(24001 + i)}`,
      destination: CITIES[Math.floor(rnd() * CITIES.length)],
      category: CATEGORIES[Math.floor(rnd() * CATEGORIES.length)],
      qty: 5 + Math.floor(rnd() * 240),
      status: STATUSES[Math.floor(rnd() * (i < 6 ? 2 : STATUSES.length))],
      date: d.toISOString().slice(0, 10),
    };
  });
}

/** Satu titik data berikutnya: jalan acak yang dibatasi 20..90 pesanan/menit. */
export function nextValue(prev: number, rnd: () => number = Math.random): number {
  const v = prev + (rnd() - 0.5) * 14;
  return Math.round(Math.min(90, Math.max(20, v)));
}

export function buildSeries(n = 30, stepMs = 2000, now = Date.now()): Point[] {
  const rnd = mulberry32(7);
  const out: Point[] = [];
  let v = 52;
  for (let i = n - 1; i >= 0; i--) {
    v = nextValue(v, rnd);
    out.push({ t: now - i * stepMs, value: v });
  }
  return out;
}

/** Deret 14 hari yang berakhir di `end`, berbiji agar selalu sama. */
export function buildSpark(end: number, spread: number, seed: number, n = 14): number[] {
  const rnd = mulberry32(seed);
  const out = [end];
  for (let i = 1; i < n; i++) out.unshift(Math.max(0, Math.round((out[0] + (rnd() - 0.5) * spread) * 10) / 10));
  return out;
}

export function buildKpis(shipments: Shipment[], last: number): Kpi[] {
  const count = (s: ShipmentStatus) => shipments.filter((x) => x.status === s).length;
  const inProcess = count('Diproses');
  const delayed = count('Tertunda');
  return [
    { key: 'per_minute', label: 'Laju pesanan', value: last, unit: '/menit', delta: 4.2, spark: buildSpark(last, 12, 11) },
    { key: 'in_process', label: 'Sedang diproses', value: inProcess, unit: 'kiriman', delta: -2.1, spark: buildSpark(inProcess, 4, 12) },
    { key: 'delayed', label: 'Tertunda', value: delayed, unit: 'kiriman', delta: 1.3, spark: buildSpark(delayed, 3, 13) },
    { key: 'on_time', label: 'Tepat waktu', value: 96.4, unit: '%', delta: 0.8, spark: buildSpark(96.4, 1.6, 14) },
  ];
}

/** Daftar SKU fiktif; sebagian sengaja di bawah stok minimum. */
export function buildStock(): StockItem[] {
  return [
    { sku: 'KMS-0412', name: 'Kardus 40×30×30 cm', location: 'Rak A-03-2', onHand: 38, min: 120, unit: 'lembar' },
    { sku: 'ATK-1180', name: 'Label termal 100×150', location: 'Rak C-01-4', onHand: 6, min: 20, unit: 'rol' },
    { sku: 'SCD-2207', name: 'Bantalan rem motor', location: 'Rak D-07-1', onHand: 14, min: 25, unit: 'set' },
    { sku: 'BRS-0033', name: 'Cairan pembersih lantai 5 L', location: 'Rak F-02-3', onHand: 9, min: 12, unit: 'jeriken' },
    { sku: 'ELK-3051', name: 'Baterai AA isi 4', location: 'Rak B-05-2', onHand: 64, min: 60, unit: 'pak' },
    { sku: 'KMS-0415', name: 'Lakban cokelat 48 mm', location: 'Rak A-03-4', onHand: 210, min: 100, unit: 'rol' },
  ];
}

/** SKU yang perlu dipesan ulang: stok <= 110% stok minimum, paling kritis di atas. */
export function lowStock(items: readonly StockItem[]): StockItem[] {
  return items.filter((s) => s.onHand <= s.min * 1.1).sort((a, b) => a.onHand / a.min - b.onHand / b.min);
}
