import { EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { datadogLogs } from '@datadog/browser-logs';
import { datadogRum } from '@datadog/browser-rum';
import { APP_ENV } from '@prypco/shared-env';

/**
 * Bootstraps Datadog RUM + Logs at app startup. No-op when
 * `APP_ENV.datadog` is `null` (so dev environments can disable telemetry).
 *
 * Usage in `app.config.ts`:
 *   provideDatadog()
 */
export function provideDatadog(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const env = inject(APP_ENV);
      const cfg = env.datadog;
      if (!cfg) return;

      datadogRum.init({
        applicationId: cfg.applicationId,
        clientToken: cfg.clientToken,
        site: cfg.site,
        service: cfg.service,
        env: cfg.env,
        version: cfg.version,
        sessionSampleRate: 100,
        sessionReplaySampleRate: 20,
        trackUserInteractions: true,
        trackResources: true,
        trackLongTasks: true,
        defaultPrivacyLevel: 'mask-user-input',
      });

      datadogLogs.init({
        clientToken: cfg.clientToken,
        site: cfg.site,
        service: cfg.service,
        env: cfg.env,
        version: cfg.version,
        forwardErrorsToLogs: true,
        sessionSampleRate: 100,
      });

      datadogRum.startSessionReplayRecording();
    }),
  ]);
}
