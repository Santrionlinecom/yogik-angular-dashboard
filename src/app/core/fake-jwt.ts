/**
 * JWT PALSU untuk demo. Tidak ditandatangani secara kriptografis: tanda tangan
 * hanya string 'demo-unsigned'. Backend sungguhan (Flask) harus menerbitkan dan
 * memverifikasi token aslinya sendiri.
 */
export interface JwtPayload {
  sub: number;
  name: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
  exp: number; // detik sejak epoch
}

function b64url(text: string): string {
  const bin = Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join('');
  return btoa(bin).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function fromB64url(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function signFakeJwt(payload: JwtPayload): string {
  return [b64url(JSON.stringify({ alg: 'none', typ: 'JWT' })), b64url(JSON.stringify(payload)), 'demo-unsigned'].join('.');
}

export function decodeJwt(token: string | null): JwtPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const p = JSON.parse(fromB64url(parts[1])) as JwtPayload;
    if (typeof p.exp !== 'number' || p.exp * 1000 < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}
