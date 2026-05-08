import { EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { AmplitudeService } from './amplitude.service';

/**
 * Bootstraps Amplitude analytics at app startup. Idempotent — `init()` is a
 * no-op if already initialized or if `APP_ENV.amplitude` is `null`.
 *
 * Usage in `app.config.ts`:
 *   provideAmplitude()
 */
export function provideAmplitude(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      inject(AmplitudeService).init();
    }),
  ]);
}
