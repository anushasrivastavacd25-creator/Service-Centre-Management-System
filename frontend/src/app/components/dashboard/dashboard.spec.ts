import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should render the DASHBOARD payload', async () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('http://localhost:8080/api/dashboard').flush({
      totalJobCards: 7, openJobCards: 2, inProgressJobCards: 3, completedJobCards: 2,
      totalCustomers: 5, totalVehicles: 6, totalBookings: 4, availableTechnicians: 1,
      recentJobCards: [{
        id: 1, jobCardNumber: 'JC-1', customerName: 'Ravi Kumar', vehicleNumber: 'KA01AB1234',
        technicianName: 'Suresh Gowda', status: 'OPEN', estimatedCost: 4500, issueDescription: 'x',
        createdAt: '2026-12-07T10:00:00'
      }]
    });
    await fixture.whenStable();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('JC-1');
    expect(text).toContain('Suresh Gowda');
    expect(text).toContain('5 job cards are on the floor');   // 2 open + 3 in progress
    expect(text).toContain('Technicians available');
  });
});
