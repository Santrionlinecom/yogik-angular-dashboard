import { HttpErrorResponse, HttpEvent, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, delay, dematerialize, materialize, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { decodeJwt, signFakeJwt } from './fake-jwt';
import { DEMO_ACCOUNTS, UserStore, buildKpis, buildSeries, buildShipments, buildStock } from './mock-db';
import { LoginResponse, Role, User } from './models';

/**
 * Mock REST API berbentuk Flask. Menjawab request ke `${environment.apiUrl}/...`
 * di browser, sehingga service Angular ditulis persis seperti memanggil server
 * sungguhan. Matikan dengan `environment.useMockApi = false`.
 *
 * Rute yang ditiru (sama dengan flask_example/app.py):
 *   POST  /api/login
 *   GET   /api/users          POST /api/users      PATCH /api/users/<id>
 *   GET   /api/metrics        GET  /api/shipments      GET /api/stock
 */
const store = new UserStore();
const shipments = buildShipments();
const LATENCY_MS = 250;

function ok<T>(body: T, status = 200): Observable<HttpEvent<T>> {
  return of(new HttpResponse({ status, body })).pipe(delay(LATENCY_MS));
}

function fail(req: HttpRequest<unknown>, status: number, message: string): Observable<never> {
  // materialize/dematerialize agar error tetap mengikuti jeda latensi.
  return throwError(() => new HttpErrorResponse({ status, error: { error: message }, url: req.url })).pipe(
    materialize(),
    delay(LATENCY_MS),
    dematerialize(),
  );
}

export function handleMockRequest(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> | null {
  const base = environment.apiUrl.replace(/\/$/, '');
  if (!req.url.startsWith(base + '/')) return null;
  const path = req.url.slice(base.length).split('?')[0];
  const method = req.method.toUpperCase();

  if (method === 'POST' && path === '/login') {
    const body = (req.body ?? {}) as { email?: string; password?: string };
    const email = (body.email ?? '').trim().toLowerCase();
    const acct = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === body.password);
    const user = store.all().find((u) => u.email === email);
    if (!acct || !user) return fail(req, 401, 'Email atau kata sandi salah.');
    if (!user.active) return fail(req, 403, 'Akun ini dinonaktifkan.');
    const token = signFakeJwt({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 8 * 3600,
    });
    const res: LoginResponse = {
      access_token: token,
      token_type: 'bearer',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
    return ok(res);
  }

  // Semua rute lain butuh Authorization: Bearer <token>, seperti @jwt_required di Flask.
  const claims = decodeJwt(req.headers.get('Authorization')?.replace(/^Bearer /, '') ?? null);
  if (!claims) return fail(req, 401, 'Token tidak ada atau kedaluwarsa.');

  if (method === 'GET' && path === '/metrics') {
    const series = buildSeries();
    return ok({ kpis: buildKpis(shipments, series[series.length - 1].value), series });
  }
  if (method === 'GET' && path === '/shipments') {
    return ok({ items: shipments, total: shipments.length });
  }
  if (method === 'GET' && path === '/stock') {
    const items = buildStock();
    return ok({ items, total: items.length });
  }
  if (method === 'GET' && path === '/users') {
    const items = store.all();
    return ok({ items, total: items.length });
  }

  const isWrite = method === 'POST' || method === 'PATCH';
  if (isWrite && path.startsWith('/users') && claims.role !== 'admin') {
    return fail(req, 403, 'Hanya admin yang boleh mengubah pengguna.');
  }

  if (method === 'POST' && path === '/users') {
    const body = req.body as Partial<User>;
    const users = store.all();
    const email = (body.email ?? '').trim().toLowerCase();
    if (!body.name || !email) return fail(req, 422, 'Nama dan email wajib diisi.');
    if (users.some((u) => u.email === email)) return fail(req, 409, 'Email sudah terdaftar.');
    const user: User = {
      id: Math.max(0, ...users.map((u) => u.id)) + 1,
      name: body.name.trim(),
      email,
      role: (body.role ?? 'viewer') as Role,
      active: true,
      created_at: new Date().toISOString().slice(0, 10),
    };
    store.save([...users, user]);
    return ok(user, 201);
  }

  const m = /^\/users\/(\d+)$/.exec(path);
  if (method === 'PATCH' && m) {
    const id = Number(m[1]);
    const users = store.all();
    const idx = users.findIndex((u) => u.id === id);
    if (idx < 0) return fail(req, 404, 'Pengguna tidak ditemukan.');
    if (id === claims.sub) return fail(req, 400, 'Tidak bisa mengubah akun sendiri.');
    const patch = req.body as Partial<Pick<User, 'role' | 'active'>>;
    const updated: User = { ...users[idx], ...pick(patch) };
    users[idx] = updated;
    store.save(users);
    return ok(updated);
  }

  if (method === 'POST' && path === '/users/reset') {
    const items = store.reset();
    return ok({ items, total: items.length });
  }

  return fail(req, 404, `Rute ${method} ${path} tidak ada di mock API.`);
}

function pick(p: Partial<Pick<User, 'role' | 'active'>>): Partial<User> {
  const out: Partial<User> = {};
  if (p.role === 'admin' || p.role === 'operator' || p.role === 'viewer') out.role = p.role;
  if (typeof p.active === 'boolean') out.active = p.active;
  return out;
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMockApi) return next(req);
  return handleMockRequest(req) ?? next(req);
};
