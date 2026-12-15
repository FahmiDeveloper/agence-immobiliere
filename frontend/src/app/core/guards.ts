import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn() ? true : router.createUrlTree(['/admin/login']);
};

export const gerantGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) return router.createUrlTree(['/admin/login']);
  // L'employe gere les biens et les demandes, sans modifier les parametres ni les comptes (spec. A10).
  return auth.isGerant() ? true : router.createUrlTree(['/admin/biens']);
};
