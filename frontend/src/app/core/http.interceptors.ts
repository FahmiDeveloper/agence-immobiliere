import { HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

const TOKEN_KEY = 'agence_token';
let redirectingToLogin = false;

export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && request.url.startsWith(environment.apiUrl)) {
    request = request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }
  return next(request);
};

export const unauthorizedInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const injector = inject(Injector);
  return next(request).pipe(
    catchError((error: { status?: number }) => {
      if (error.status === 401 && !request.url.includes('/api/auth/login')) {
        const current = router.url === '/' ? window.location.pathname + window.location.search : router.url;
        const redirect = current.startsWith('/admin') && !current.startsWith('/admin/login') ? current : null;
        // Resolution différée pour éviter un cycle AuthService -> HttpClient -> intercepteur.
        injector.get(AuthService).logout(false);
        if (redirect && !redirectingToLogin) {
          redirectingToLogin = true;
          void router
            .navigate(['/admin/login'], { queryParams: { redirect } })
            .finally(() => {
              redirectingToLogin = false;
            });
        } else if (!redirect && !current.startsWith('/admin/login')) {
          void router.navigate(['/admin/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
