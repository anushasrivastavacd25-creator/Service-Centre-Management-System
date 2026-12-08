import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JobCard, JobStatus } from '../models/job-card.model';
import { API_BASE } from '../api';

@Injectable({ providedIn: 'root' })
export class JobCardService {
  private http = inject(HttpClient);
  private apiUrl = `${API_BASE}/job-cards`;

  getAll(): Observable<JobCard[]> {
    return this.http.get<JobCard[]>(this.apiUrl);
  }

  getById(id: number): Observable<JobCard> {
    return this.http.get<JobCard>(`${this.apiUrl}/${id}`);
  }

  create(item: JobCard): Observable<JobCard> {
    return this.http.post<JobCard>(this.apiUrl, item);
  }

  update(id: number, item: JobCard): Observable<JobCard> {
    return this.http.put<JobCard>(`${this.apiUrl}/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  updateStatus(id: number, status: JobStatus): Observable<JobCard> {
    return this.http.patch<JobCard>(`${this.apiUrl}/${id}/status`, { status });
  }
}
