import { FormControl } from '@angular/forms';
import { User } from '../../core/models';
import { uniqueEmail } from './users';

describe('uniqueEmail validator', () => {
  const users: User[] = [
    { id: 1, name: 'A', email: 'a@contoh.test', role: 'admin', active: true, created_at: '2026-01-01' },
  ];

  it('menandai email yang sudah dipakai (tanpa peduli kapital/spasi)', () => {
    expect(uniqueEmail(() => users)(new FormControl(' A@contoh.test '))).toEqual({ taken: true });
  });

  it('meloloskan email baru', () => {
    expect(uniqueEmail(() => users)(new FormControl('b@contoh.test'))).toBeNull();
  });
});
