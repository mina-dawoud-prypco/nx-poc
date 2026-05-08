import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { filter, take, timeout } from 'rxjs/operators';
import { APP_ENV } from '@prypco/shared-env';
import { AuthService } from '../services/auth.service';

/**
 * Allows navigation only when the user has an active session.
 * Triggers a non-blocking session load on first call, then waits up to
 * 10s for `isInitialized`. Redirects to `APP_ENV.auth.loginRedirect` on failure.
 */
export const oryAuthGuard: CanActivateFn = async () => {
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
  } catch (error) {
    console.error('Auth guard: timed out waiting for auth init', error);
    router.navigateByUrl(env.auth.loginRedirect);
    return false;
  }

  if (auth.isAuthenticated()) return true;
  router.navigateByUrl(env.auth.loginRedirect);
  return false;
};
