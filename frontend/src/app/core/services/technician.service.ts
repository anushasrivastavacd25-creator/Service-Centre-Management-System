import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Technician } from '../models/technician.model';
import { API_BASE } from '../api';

@Injectable({ providedIn: 'root' })
export class TechnicianService {
  private http = inject(HttpClient);
  private apiUrl = `${API_BASE}/technicians`;

  getAll(): Observable<Technician[]> {
    return this.http.get<Technician[]>(this.apiUrl);
  }

  getById(id: number): Observable<Technician> {
    return this.http.get<Technician>(`${this.apiUrl}/${id}`);
  }

  create(item: Technician): Observable<Technician> {
    return this.http.post<Technician>(this.apiUrl, item);
  }

  update(id: number, item: Technician): Observable<Technician> {
    return this.http.put<Technician>(`${this.apiUrl}/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
