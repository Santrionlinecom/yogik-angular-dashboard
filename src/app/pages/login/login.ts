import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { DEMO_ACCOUNTS } from '../../core/mock-db';
import { Icon } from '../../shared/icon';
import { Logo } from '../../shared/logo';
import { Photo } from '../../shared/photo';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Logo, Icon, Photo],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Diisi otomatis dari ?next=... oleh withComponentInputBinding(). */
  readonly next = input<string>();

  protected readonly accounts = DEMO_ACCOUNTS;
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected useAccount(email: string, password: string): void {
    this.form.setValue({ email, password });
    this.error.set(null);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => {
        this.busy.set(false);
        const target = this.next();
        void this.router.navigateByUrl(target?.startsWith('/dashboard') ? target : '/dashboard');
      },
      error: (e: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set((e.error as { error?: string } | null)?.error ?? 'Gagal masuk. Coba lagi.');
      },
    });
  }
}
