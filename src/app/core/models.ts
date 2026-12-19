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
