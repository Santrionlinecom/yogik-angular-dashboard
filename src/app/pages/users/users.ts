import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ROLE_LABEL, Role, User } from '../../core/models';
import { Icon } from '../../shared/icon';
import { initialsOf } from '../../shared/format';

/** Validator: email belum dipakai pengguna lain (dicek di klien; server tetap mengecek 409). */
export function uniqueEmail(existing: () => readonly User[]): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = String(c.value ?? '').trim().toLowerCase();
    return v && existing().some((u) => u.email === v) ? { taken: true } : null;
  };
}

@Component({
  selector: 'app-users',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './users.html',
})
export class Users {
  private readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly users = signal<User[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly message = signal<{ kind: 'ok' | 'err'; text: string } | null>(null);
  protected readonly roles: Role[] = ['admin', 'operator', 'viewer'];
  protected readonly roleLabel = ROLE_LABEL;
  protected readonly initials = initialsOf;
  protected readonly activeCount = computed(() => this.users().filter((u) => u.active).length);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
    email: ['', [Validators.required, Validators.email, uniqueEmail(() => this.users())]],
    role: ['operator' as Role, Validators.required],
  });

  constructor() {
    this.load();
    if (!this.auth.isAdmin()) this.form.disable();
  }

  private load(): void {
    this.loading.set(true);
    this.api.users().subscribe({
      next: (r) => {
        this.users.set(r.items);
        this.loading.set(false);
        // Email yang diketik sebelum daftar selesai dimuat perlu dicek ulang.
        this.form.controls.email.updateValueAndValidity();
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  protected isSelf(u: User): boolean {
    return u.id === this.auth.claims()?.sub;
  }

  protected add(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const v = this.form.getRawValue();
    this.api.createUser({ name: v.name.trim(), email: v.email.trim().toLowerCase(), role: v.role }).subscribe({
      next: (u) => {
        this.users.update((list) => [...list, u]);
        this.form.reset({ name: '', email: '', role: 'operator' });
        this.saving.set(false);
        this.message.set({ kind: 'ok', text: `${u.name} ditambahkan sebagai ${ROLE_LABEL[u.role]}.` });
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  protected changeRole(u: User, role: string): void {
    this.patch(u, { role: role as Role }, `Peran ${u.name} sekarang ${ROLE_LABEL[role as Role]}.`);
  }

  protected toggleActive(u: User): void {
    this.patch(u, { active: !u.active }, `${u.name} ${u.active ? 'dinonaktifkan' : 'diaktifkan kembali'}.`);
  }

  protected reset(): void {
    this.api.resetUsers().subscribe({
      next: (r) => {
        this.users.set(r.items);
        this.message.set({ kind: 'ok', text: 'Data pengguna dikembalikan ke contoh awal.' });
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  private patch(u: User, body: Partial<Pick<User, 'role' | 'active'>>, okText: string): void {
    this.api.updateUser(u.id, body).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        this.message.set({ kind: 'ok', text: okText });
      },
      error: (e: HttpErrorResponse) => {
        this.fail(e);
        this.users.update((list) => [...list]); // kembalikan select ke nilai lama
      },
    });
  }

  private fail(e: HttpErrorResponse): void {
    this.saving.set(false);
    this.loading.set(false);
    this.message.set({ kind: 'err', text: (e.error as { error?: string } | null)?.error ?? 'Terjadi kesalahan.' });
  }
}
