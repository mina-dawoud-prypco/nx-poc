import { inject, provideAppInitializer } from '@angular/core';
import { APP_ENV } from '@prypco/shared-env';
import { AuthService } from '../services/auth.service';

/**
 * Non-blocking session bootstrap on app start.
 * Skipped on routes flagged in `APP_ENV.auth.publicPaths` (e.g. `/login`)
 * so unauthenticated visitors don't hit Ory before they need to.
 *
 * Usage in `app.config.ts`:
 *   provideAuthInitializer()
 */
export function provideAuthInitializer() {
  return provideAppInitializer(() => {
    const env = inject(APP_ENV);
    const auth = inject(AuthService);

    const currentUrl = typeof globalThis.location !== 'undefined' ? globalThis.location.href : '';
    const isPublicPage = env.auth.publicPaths.some(path => currentUrl.includes(path));

    if (!isPublicPage) {
      auth.loadSession().subscribe();
    } else {
      // Mark as initialized so guards on public pages don't block forever.
      auth.loadSession().subscribe();
    }
  });
}
