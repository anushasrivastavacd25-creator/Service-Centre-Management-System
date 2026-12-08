import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_BASE } from './api';

export interface AuthUser {
  token: string;
  username: string;
  fullName: string;
  role: string;
}

const STORAGE_KEY = 'sc_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private userSignal = signal<AuthUser | null>(this.restore());

  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.userSignal() !== null);

  get token(): string | null {
    return this.userSignal()?.token ?? null;
  }

  /** Creates a new account on the server and signs the new user in. */
  register(fullName: string, username: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${API_BASE}/auth/register`, { fullName, username, password }).pipe(
      tap((u) => {
        this.userSignal.set(u);
        this.persist(u);
      })
    );
  }

  login(username: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${API_BASE}/auth/login`, { username, password }).pipe(
      tap((u) => {
        this.userSignal.set(u);
        this.persist(u);
      })
    );
  }

  /** Signs out; tells the server unless the session already expired (expired = true). */
  logout(expired = false): void {
    if (!expired && this.token) {
      this.http.post(`${API_BASE}/auth/logout`, {}).subscribe({ error: () => undefined });
    }
    this.userSignal.set(null);
    this.persist(null);
    void this.router.navigate(['/login']);
  }

  private persist(u: AuthUser | null): void {
    try {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable (private mode): the session just lasts until the tab is closed */
    }
  }

  private restore(): AuthUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const u = raw ? (JSON.parse(raw) as AuthUser) : null;
      return u?.token ? u : null;
    } catch {
      return null;
    }
  }
}
