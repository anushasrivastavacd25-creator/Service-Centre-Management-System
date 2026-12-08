import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';
import { AuthService } from '../../core/auth.service';

describe('Login', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('signs in, stores the session and goes to the dashboard', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    fixture.componentInstance.username = 'admin';
    fixture.componentInstance.password = 'admin123';
    fixture.componentInstance.submit();

    const req = TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.body).toEqual({ username: 'admin', password: 'admin123' });
    req.flush({ token: 'abc', username: 'admin', fullName: 'Administrator', role: 'ADMIN' });

    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(true);
    expect(JSON.parse(localStorage.getItem('sc_auth') ?? '{}').token).toBe('abc');
    expect(navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('shows the server message and clears the password when the sign-in is rejected', async () => {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    fixture.componentInstance.username = 'admin';
    fixture.componentInstance.password = 'wrong';
    fixture.componentInstance.submit();
    TestBed.inject(HttpTestingController)
      .expectOne('http://localhost:8080/api/auth/login')
      .flush({ status: 401, error: 'Invalid username or password' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Invalid username or password');
    expect(fixture.componentInstance.password).toBe('');
    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(false);
  });

  it('registers a new user, stores the session and goes to the dashboard', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.setMode('signup');
    c.fullName = 'Ravi Kumar';
    c.username = 'ravi';
    c.password = 'secret1';
    c.confirmPassword = 'secret1';
    c.submit();

    const req = TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/api/auth/register');
    expect(req.request.body).toEqual({ fullName: 'Ravi Kumar', username: 'ravi', password: 'secret1' });
    req.flush({ token: 'xyz', username: 'ravi', fullName: 'Ravi Kumar', role: 'USER' });

    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(true);
    expect(navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('does not call the server when the passwords do not match', () => {
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.setMode('signup');
    c.fullName = 'Ravi Kumar';
    c.username = 'ravi';
    c.password = 'secret1';
    c.confirmPassword = 'different';
    c.submit();
    TestBed.inject(HttpTestingController).expectNone('http://localhost:8080/api/auth/register');
    expect(c.error()).toBe('Passwords do not match');
  });
});
