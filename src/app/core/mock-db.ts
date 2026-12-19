import { Kpi, Point, Shipment, ShipmentStatus, User } from './models';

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

export function buildKpis(shipments: Shipment[], last: number): Kpi[] {
  const count = (s: ShipmentStatus) => shipments.filter((x) => x.status === s).length;
  return [
    { key: 'per_minute', label: 'Pesanan / menit', value: last, unit: '', delta: 4.2 },
    { key: 'in_process', label: 'Sedang diproses', value: count('Diproses'), unit: 'kiriman', delta: -2.1 },
    { key: 'delayed', label: 'Tertunda', value: count('Tertunda'), unit: 'kiriman', delta: 1.3 },
    { key: 'on_time', label: 'Tepat waktu', value: 96.4, unit: '%', delta: 0.8 },
  ];
}
