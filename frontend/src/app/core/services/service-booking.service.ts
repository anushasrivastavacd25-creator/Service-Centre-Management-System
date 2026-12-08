import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServiceBooking } from '../models/service-booking.model';
import { API_BASE } from '../api';

@Injectable({ providedIn: 'root' })
export class ServiceBookingService {
  private http = inject(HttpClient);
  private apiUrl = `${API_BASE}/bookings`;

  getAll(): Observable<ServiceBooking[]> {
    return this.http.get<ServiceBooking[]>(this.apiUrl);
  }

  getById(id: number): Observable<ServiceBooking> {
    return this.http.get<ServiceBooking>(`${this.apiUrl}/${id}`);
  }

  create(item: ServiceBooking): Observable<ServiceBooking> {
    return this.http.post<ServiceBooking>(this.apiUrl, item);
  }

  update(id: number, item: ServiceBooking): Observable<ServiceBooking> {
    return this.http.put<ServiceBooking>(`${this.apiUrl}/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
