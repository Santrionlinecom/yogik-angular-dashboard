import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Gudang Contoh: dasbor operasional (demo Angular fiktif)',
    loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing),
  },
  {
    path: 'login',
    title: 'Masuk · Gudang Contoh (demo)',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/shell/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        title: 'Ringkasan · Gudang Contoh (demo)',
        loadComponent: () => import('./pages/overview/overview').then((m) => m.Overview),
      },
      {
        path: 'pengguna',
        title: 'Pengguna · Gudang Contoh (demo)',
        loadComponent: () => import('./pages/users/users').then((m) => m.Users),
      },
    ],
  },
  {
    path: '**',
    title: 'Halaman tidak ditemukan · Gudang Contoh (demo)',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
