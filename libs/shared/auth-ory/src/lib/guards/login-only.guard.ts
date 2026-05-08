import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { filter, take, timeout } from 'rxjs/operators';
import { APP_ENV } from '@prypco/shared-env';
import { AuthService } from '../services/auth.service';

/**
 * Prevents authenticated users from seeing the login page.
 * Waits for `isInitialized` so authed users don't briefly see the form
 * before being redirected (the "flash of login" problem).
 */
export const loginOnlyGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const env = inject(APP_ENV);

  if (!auth.isInitialized()) {
    auth.loadSession().subscribe();
  }

  try {
    await firstValueFrom(
      toObservable(auth.isInitialized).pipe(
        filter(initialized => initialized === true),
        take(1),
        timeout(10000)
      )
    );
  } catch {
    return true;
  }

  if (auth.isAuthenticated()) {
    router.navigateByUrl(env.auth.postLoginRedirect);
    return false;
  }
  return true;
};
