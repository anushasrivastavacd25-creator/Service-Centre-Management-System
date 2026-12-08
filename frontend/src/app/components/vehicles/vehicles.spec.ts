import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Vehicles } from './vehicles';

describe('Vehicles', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Vehicles],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should create and request its data from the API', () => {
    const fixture = TestBed.createComponent(Vehicles);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    const http = TestBed.inject(HttpTestingController);
    expect(http.match((r) => r.url.startsWith('http://localhost:8080/api/')).length).toBeGreaterThan(0);
  });
});

describe('Vehicles owner entry', () => {
  const api = 'http://localhost:8080/api';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Vehicles],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  function setup() {
    const fixture = TestBed.createComponent(Vehicles);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${api}/vehicles`).flush([]);
    http.expectOne(`${api}/customers`).flush([
      { id: 1, customerName: 'Ravi Kumar', phone: '9876543210', email: '', address: '', status: 'ACTIVE' }
    ]);
    return { page: fixture.componentInstance, http };
  }

  it('saves a new customer first, then the vehicle for that customer', () => {
    const { page, http } = setup();
    page.ownerName = 'Asha Rao';
    page.ownerPhone = '9000000001';
    page.save();
    const customer = http.expectOne(`${api}/customers`);
    expect(customer.request.body.customerName).toBe('Asha Rao');
    customer.flush({ ...customer.request.body, id: 7 });
    expect(http.expectOne(`${api}/vehicles`).request.body.customerId).toBe(7);
  });

  it('reuses a customer with the same name and phone', () => {
    const { page, http } = setup();
    page.ownerName = ' ravi kumar ';
    page.ownerPhone = '9876543210';
    page.save();
    http.expectNone(`${api}/customers`);
    expect(http.expectOne(`${api}/vehicles`).request.body.customerId).toBe(1);
  });
});
