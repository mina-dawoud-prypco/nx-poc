import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { Observable, of, timer } from 'rxjs';
import { catchError, filter, map, switchMap } from 'rxjs/operators';
import { APP_ENV } from '@prypco/shared-env';

const STORAGE_KEY = 'APP_VERSION';

/**
 * Detects when a new app version has been deployed and exposes a signal so
 * the host app can render a "reload" overlay. Polling targets the running
 * app's own origin (per-app isolation is automatic — each app has its own
 * domain in production, and dev serves are scoped by port).
 *
 * Disabled when `APP_ENV.versionCheck` is `null`.
 *
 * Mirrors PrypcoBrokerHub's `VersionCheckService` + `AppVersionFacadeService`,
 * but signal-based (no NgRx).
 */
@Injectable({ providedIn: 'root' })
export class VersionCheckService {
  private readonly env = inject(APP_ENV);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _updateAvailable = signal<boolean>(false);
  private readonly _latestVersion = signal<string>('');

  readonly updateAvailable = this._updateAvailable.asReadonly();
  readonly latestVersion = this._latestVersion.asReadonly();

  init(): void {
    const cfg = this.env.versionCheck;
    if (!cfg) return;

    timer(0, cfg.intervalMs)
      .pipe(
        switchMap(() => this.fetchVersion()),
        filter(version => !!version),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(version => this.handleVersion(version));
  }

  /** Persist the latest version + clear the overlay (used on reload click). */
  acknowledge(): void {
    try {
      localStorage.setItem(STORAGE_KEY, this._latestVersion());
    } catch (error) {
      console.error('VersionCheck: failed to persist acknowledged version', error);
    }
    this._updateAvailable.set(false);
  }

  private fetchVersion(): Observable<string> {
    const cfg = this.env.versionCheck;
    if (!cfg) return of('');
    const url = `${globalThis.location.origin}${cfg.versionFilePath}?t=${Date.now()}`;
    return this.http
      .get(url, { responseType: 'text', headers: { 'Cache-Control': 'no-cache' } })
      .pipe(
        map(version => version.trim()),
        catchError(() => of(''))
      );
  }

  private handleVersion(version: string): void {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      // localStorage unavailable (private browsing on some platforms) — soft-fail.
      return;
    }

    if (!stored) {
      // First run since clean install / cleared storage. Seed only — don't notify.
      try {
        localStorage.setItem(STORAGE_KEY, version);
      } catch {
        /* noop */
      }
      return;
    }

    if (stored !== version) {
      this._latestVersion.set(version);
      this._updateAvailable.set(true);
    }
  }
}
