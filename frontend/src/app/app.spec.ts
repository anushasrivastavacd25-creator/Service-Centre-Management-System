import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

const providers = () => [provideHttpClient(), provideHttpClientTesting(), provideRouter([])];

describe('App', () => {
  afterEach(() => localStorage.clear());

  it('shows no navigation while signed out', async () => {
    await TestBed.configureTestingModule({ imports: [App], providers: providers() }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.appbar')).toBeNull();
  });

  it('shows the brand, all six links and the user when signed in', async () => {
    localStorage.setItem('sc_auth', JSON.stringify({ token: 't', username: 'admin', fullName: 'Asha Rao', role: 'ADMIN' }));
    await TestBed.configureTestingModule({ imports: [App], providers: providers() }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.appbar .brand img[alt="PitLog"]')).not.toBeNull();
    expect(el.querySelectorAll('.nav-item').length).toBe(6);
    expect(el.querySelector('.user-name')?.textContent).toContain('Asha Rao');
    expect(el.querySelector('.avatar')?.textContent).toContain('AR');
  });
});
