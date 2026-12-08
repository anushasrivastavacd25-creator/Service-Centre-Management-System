import { HttpErrorResponse } from '@angular/common/http';

/** Base URL of the Spring Boot backend. Change here if the API runs elsewhere. */
export const API_BASE = 'http://localhost:8080/api';

/** Turns a failed HTTP call into a readable message (uses the backend's JSON error body when present). */
export function apiError(e: unknown): string {
  const err = e as HttpErrorResponse;
  if (err?.status === 0) {
    return `Cannot reach the API at ${API_BASE}. Is the backend running?`;
  }
  const body = err?.error;
  if (body?.fieldErrors) {
    return Object.values(body.fieldErrors).join('. ');
  }
  return body?.error ?? err?.message ?? 'Request failed';
}

/** Today's date as yyyy-MM-dd in the browser's local time (for <input type="date"> min/default values). */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
