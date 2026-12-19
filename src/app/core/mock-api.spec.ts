import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { mockApiInterceptor } from './mock-api.interceptor';
import { ListResponse, User } from './models';

describe('mock API (bentuk Flask) + interceptor', () => {
  let http: HttpClient;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(withInterceptors([authInterceptor, mockApiInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
    auth = TestBed.inject(AuthService);
  });

  it('menolak /api/users tanpa token (401)', async () => {
    const err = await firstValueFrom(http.get('/api/users')).catch((e: HttpErrorResponse) => e);
    expect((err as HttpErrorResponse).status).toBe(401);
  });

  it('login menyimpan token, lalu interceptor menempelkan Bearer', async () => {
    await firstValueFrom(auth.login('admin@contoh.test', 'demo123'));
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.isAdmin()).toBe(true);
    const res = await firstValueFrom(http.get<ListResponse<User>>('/api/users'));
    expect(res.total).toBeGreaterThan(3);
  });

  it('salah sandi menghasilkan 401 dan tidak login', async () => {
    const err = await firstValueFrom(auth.login('admin@contoh.test', 'salah123')).catch((e: HttpErrorResponse) => e);
    expect((err as HttpErrorResponse).status).toBe(401);
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('pemantau tidak boleh menambah pengguna (403)', async () => {
    await firstValueFrom(auth.login('pemantau@contoh.test', 'demo123'));
    const err = await firstValueFrom(http.post('/api/users', { name: 'Baru', email: 'baru@contoh.test', role: 'viewer' })).catch(
      (e: HttpErrorResponse) => e,
    );
    expect((err as HttpErrorResponse).status).toBe(403);
  });

  it('admin bisa menambah pengguna, email ganda ditolak 409', async () => {
    await firstValueFrom(auth.login('admin@contoh.test', 'demo123'));
    const body = { name: 'Petugas Baru', email: 'baru@contoh.test', role: 'operator' };
    const created = await firstValueFrom(http.post<User>('/api/users', body));
    expect(created.id).toBeGreaterThan(0);
    const dup = await firstValueFrom(http.post('/api/users', body)).catch((e: HttpErrorResponse) => e);
    expect((dup as HttpErrorResponse).status).toBe(409);
  });
});
