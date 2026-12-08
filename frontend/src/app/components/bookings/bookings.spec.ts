import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Bookings } from './bookings';

describe('Bookings', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bookings],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should create and request its data from the API', () => {
    const fixture = TestBed.createComponent(Bookings);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    const http = TestBed.inject(HttpTestingController);
    expect(http.match((r) => r.url.startsWith('http://localhost:8080/api/')).length).toBeGreaterThan(0);
  });
});
