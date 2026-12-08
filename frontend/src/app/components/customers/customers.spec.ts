import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Customers } from './customers';

describe('Customers', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Customers],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should list customers returned by the API using the spec field names', async () => {
    const fixture = TestBed.createComponent(Customers);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('http://localhost:8080/api/customers').flush([
      { id: 1, customerName: 'Ravi Kumar', phone: '9876543210', email: 'ravi@example.com', address: 'Bengaluru', status: 'ACTIVE' }
    ]);
    await fixture.whenStable();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Ravi Kumar');
    expect(text).toContain('9876543210');
  });

  it('only accepts exactly 10 digits and lets two customers share a name', async () => {
    const fixture = TestBed.createComponent(Customers);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/api/customers').flush([
      { id: 1, customerName: 'Ravi Kumar', phone: '9876543210', email: '', address: '', status: 'ACTIVE' },
      { id: 2, customerName: 'Ravi Kumar', phone: '9123409876', email: '', address: '', status: 'ACTIVE' }
    ]);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.textContent).toContain('#1');
    expect(el.textContent).toContain('#2');

    const phone = el.querySelector('input[name=phone]') as HTMLInputElement;
    const typed = (value: string) => {
      phone.value = value;
      phone.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    typed('12345');
    expect(phone.validity.valid).toBe(false);
    typed('1234567890');
    expect(phone.validity.valid).toBe(true);
    // the keyboard filter rejects letters
    const letter = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    phone.dispatchEvent(letter);
    expect(letter.defaultPrevented).toBe(true);
    const digit = new KeyboardEvent('keydown', { key: '7', cancelable: true });
    phone.dispatchEvent(digit);
    expect(digit.defaultPrevented).toBe(false);
  });

  it('should show the backend error message', async () => {
    const fixture = TestBed.createComponent(Customers);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('http://localhost:8080/api/customers').flush(
      { status: 400, error: 'Validation failed', fieldErrors: { phone: 'Phone must be a valid 10-digit mobile number' } },
      { status: 400, statusText: 'Bad Request' }
    );
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Phone must be a valid 10-digit mobile number');
  });
});
