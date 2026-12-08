import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_BASE } from './api';

/** Adds the bearer token to API calls and signs the user out when the server says the session is no longer valid. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const isApi = req.url.startsWith(API_BASE);
  const isLogin = req.url === `${API_BASE}/auth/login` || req.url === `${API_BASE}/auth/register`;

  const outgoing = isApi && auth.token ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.token}` } }) : req;

  return next(outgoing).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && isApi && !isLogin && auth.isLoggedIn()) {
        auth.logout(true);
      }
      return throwError(() => e);
    })
  );
};
