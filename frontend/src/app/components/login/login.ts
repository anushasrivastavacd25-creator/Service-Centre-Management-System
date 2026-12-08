import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { apiError } from '../../core/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  /** 'signin' = existing user, 'signup' = register a new user */
  mode = signal<'signin' | 'signup'>('signin');

  fullName = '';
  username = '';
  password = '';
  confirmPassword = '';
  showPassword = signal(false);
  busy = signal(false);
  error = signal<string | null>(null);

  setMode(m: 'signin' | 'signup'): void {
    this.mode.set(m);
    this.error.set(null);
    this.password = '';
    this.confirmPassword = '';
    this.showPassword.set(false);
  }

  /** Client-side check for the sign-up form; returns an error message or null. */
  private validateSignup(): string | null {
    if (!this.fullName.trim()) return 'Full name is required';
    if (!/^[A-Za-z0-9._-]{3,50}$/.test(this.username.trim()))
      return 'Username must be 3-50 characters: letters, digits, dot, dash or underscore';
    if (this.password.length < 6) return 'Password must be at least 6 characters';
    if (this.password !== this.confirmPassword) return 'Passwords do not match';
    return null;
  }

  canSubmit(): boolean {
    if (this.busy()) return false;
    if (!this.username.trim() || !this.password) return false;
    return this.mode() === 'signin' || (!!this.fullName.trim() && !!this.confirmPassword);
  }

  submit(): void {
    if (!this.canSubmit()) return;
    this.error.set(null);

    if (this.mode() === 'signup') {
      const problem = this.validateSignup();
      if (problem) {
        this.error.set(problem);
        return;
      }
    }

    this.busy.set(true);
    const request$ =
      this.mode() === 'signup'
        ? this.auth.register(this.fullName.trim(), this.username.trim(), this.password)
        : this.auth.login(this.username.trim(), this.password);

    request$.subscribe({
      next: () => {
        this.busy.set(false);
        void this.router.navigate(['/dashboard']);
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(apiError(e));
        this.password = '';
        this.confirmPassword = '';
      }
    });
  }
}
