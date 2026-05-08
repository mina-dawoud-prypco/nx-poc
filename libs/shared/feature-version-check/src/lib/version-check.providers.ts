import { EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { VersionCheckService } from './version-check.service';

/**
 * Bootstraps version polling at app startup. No-op when
 * `APP_ENV.versionCheck` is `null`.
 *
 * Usage in `app.config.ts`:
 *   provideVersionCheck()
 */
export function provideVersionCheck(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      inject(VersionCheckService).init();
    }),
  ]);
}
