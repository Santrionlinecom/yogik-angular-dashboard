import { decodeJwt, signFakeJwt } from './fake-jwt';

describe('fake JWT', () => {
  const base = { sub: 1, name: 'Admin Demo', email: 'admin@contoh.test', role: 'admin' as const };

  it('bisa ditulis lalu dibaca kembali', () => {
    const token = signFakeJwt({ ...base, exp: Math.floor(Date.now() / 1000) + 60 });
    expect(token.split('.').length).toBe(3);
    expect(decodeJwt(token)?.email).toBe('admin@contoh.test');
  });

  it('menolak token kedaluwarsa atau rusak', () => {
    const expired = signFakeJwt({ ...base, exp: Math.floor(Date.now() / 1000) - 1 });
    expect(decodeJwt(expired)).toBeNull();
    expect(decodeJwt('bukan.token')).toBeNull();
    expect(decodeJwt(null)).toBeNull();
  });
});
