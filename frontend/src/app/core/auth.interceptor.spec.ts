import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  beforeEach(() => {
    localStorage.setItem('sc_auth', JSON.stringify({ token: 'tok123', username: 'admin', fullName: 'Admin', role: 'ADMIN' }));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])]
    });
  });

  afterEach(() => localStorage.clear());

  it('sends the bearer token to the API only', () => {
    const http = TestBed.inject(HttpClient);
    const ctl = TestBed.inject(HttpTestingController);
    http.get('http://localhost:8080/api/customers').subscribe();
    http.get('https://example.org/other').subscribe();
    expect(ctl.expectOne('http://localhost:8080/api/customers').request.headers.get('Authorization')).toBe('Bearer tok123');
    expect(ctl.expectOne('https://example.org/other').request.headers.has('Authorization')).toBe(false);
  });

  it('signs the user out and returns to /login when the API answers 401', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    TestBed.inject(HttpClient).get('http://localhost:8080/api/customers').subscribe({ error: () => undefined });
    TestBed.inject(HttpTestingController)
      .expectOne('http://localhost:8080/api/customers')
      .flush({ status: 401, error: 'Please sign in to continue' }, { status: 401, statusText: 'Unauthorized' });
    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
