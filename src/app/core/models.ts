export type Role = 'admin' | 'operator' | 'viewer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  created_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'bearer';
  user: Pick<User, 'id' | 'name' | 'email' | 'role'>;
}

export interface Kpi {
  key: string;
  label: string;
  value: number;
  unit: string;
  delta: number;
  /** 14 nilai harian terakhir (lama -> baru) untuk sparkline. */
  spark?: number[];
}

/** SKU yang stoknya mendekati atau di bawah stok minimum. */
export interface StockItem {
  sku: string;
  name: string;
  location: string;
  onHand: number;
  min: number;
  unit: string;
}

export interface Point {
  t: number;
  value: number;
}

export interface MetricsResponse {
  kpis: Kpi[];
  series: Point[];
}

export type ShipmentStatus = 'Diproses' | 'Dikirim' | 'Selesai' | 'Tertunda';

export interface Shipment {
  code: string;
  destination: string;
  category: string;
  qty: number;
  status: ShipmentStatus;
  date: string;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Admin',
  operator: 'Operator',
  viewer: 'Pemantau',
};
