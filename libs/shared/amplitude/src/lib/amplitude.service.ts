import { Injectable, inject, signal } from '@angular/core';
import * as amplitude from '@amplitude/analytics-browser';
import { APP_ENV } from '@prypco/shared-env';

/**
 * Thin wrapper over `@amplitude/analytics-browser`. App initialization runs
 * once via `provideAmplitude()` (`init()` is idempotent). All public methods
 * are no-ops when `APP_ENV.amplitude` is `null`, so callers don't need to
 * guard.
 */
@Injectable({ providedIn: 'root' })
export class AmplitudeService {
  private readonly env = inject(APP_ENV);
  private readonly _initialized = signal<boolean>(false);

  readonly initialized = this._initialized.asReadonly();

  get enabled(): boolean {
    return !!this.env.amplitude;
  }

  init(): void {
    const cfg = this.env.amplitude;
    if (!cfg || this._initialized()) return;

    amplitude.init(cfg.apiKey, {
      defaultTracking: cfg.defaultTracking,
    });

    this._initialized.set(true);
  }

  track(event: string, props?: Record<string, unknown>): void {
    if (!this.enabled) return;
    amplitude.track(event, props);
  }

  identify(userId: string, traits?: Record<string, unknown>): void {
    if (!this.enabled) return;
    amplitude.setUserId(userId);
    if (traits) {
      const id = new amplitude.Identify();
      Object.entries(traits).forEach(([key, value]) => id.set(key, value as never));
      amplitude.identify(id);
    }
  }

  setUserId(userId: string | undefined): void {
    if (!this.enabled) return;
    amplitude.setUserId(userId);
  }

  setUserProperties(props: Record<string, unknown>): void {
    if (!this.enabled) return;
    const id = new amplitude.Identify();
    Object.entries(props).forEach(([key, value]) => id.set(key, value as never));
    amplitude.identify(id);
  }

  reset(): void {
    if (!this.enabled) return;
    amplitude.reset();
  }
}
