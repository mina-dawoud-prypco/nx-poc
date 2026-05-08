import { Injectable, inject } from '@angular/core';
import { datadogLogs } from '@datadog/browser-logs';
import { datadogRum } from '@datadog/browser-rum';
import { APP_ENV } from '@prypco/shared-env';

/**
 * Thin wrapper over Datadog's RUM and Logs SDKs. Initialization happens once
 * at app startup via `provideDatadog()`; this service is the runtime entry
 * point for app code that needs to surface errors or context to Datadog.
 *
 * Apps that opt out (env.datadog === null) get a no-op — every method short-
 * circuits, so callers don't need to guard.
 */
@Injectable({ providedIn: 'root' })
export class DatadogService {
  private readonly env = inject(APP_ENV);

  get enabled(): boolean {
    return !!this.env.datadog;
  }

  logError(error: unknown, context?: Record<string, unknown>): void {
    if (!this.enabled) return;
    datadogRum.addError(error, context);
  }

  logInfo(message: string, context?: Record<string, unknown>): void {
    if (!this.enabled) return;
    datadogLogs.logger.info(message, context);
  }

  logWarn(message: string, context?: Record<string, unknown>): void {
    if (!this.enabled) return;
    datadogLogs.logger.warn(message, context);
  }

  addAction(name: string, context?: Record<string, unknown>): void {
    if (!this.enabled) return;
    datadogRum.addAction(name, context);
  }

  setUser(id: string, attrs?: Record<string, unknown>): void {
    if (!this.enabled) return;
    datadogRum.setUser({ id, ...attrs });
  }

  clearUser(): void {
    if (!this.enabled) return;
    datadogRum.clearUser();
  }
}
