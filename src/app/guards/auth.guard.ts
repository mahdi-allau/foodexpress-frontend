import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Protegge le rotte riservate agli utenti autenticati. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggato()) {
    return true;
  }
  router.navigate(['/login']);
  return false;
};
