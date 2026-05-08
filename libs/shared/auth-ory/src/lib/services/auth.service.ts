import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom, of } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { AuthUser, OrySession } from '../interfaces/ory.interface';
import { OryService } from './ory.service';

/**
 * High-level auth state, signal-based (no NgRx).
 *
 * - `session` / `user` / `isAuthenticated` / `isInitialized` are reactive signals.
 * - `loadSession()` is non-blocking; consumers can subscribe to `isInitialized`
 *   to know when the first session check has resolved.
 * - On 401/403 from any consumer, call `restart()` to nuke cached state and
 *   force a fresh login flow.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly oryService = inject(OryService);

  private readonly _session = signal<OrySession | null>(null);
  private readonly _isInitialized = signal<boolean>(false);
  private readonly _isLoading = signal<boolean>(false);

  readonly session = this._session.asReadonly();
  readonly isInitialized = this._isInitialized.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  readonly isAuthenticated = computed<boolean>(() => !!this._session()?.active);

  readonly user = computed<AuthUser | null>(() => {
    const s = this._session();
    if (!s) return null;
    return {
      id: s.identity.id,
      email: s.identity.traits.email,
      role: s.identity.metadata_public?.role,
    };
  });

  loadSession(): Observable<OrySession | null> {
    if (this._isLoading()) return of(this._session());
    this._isLoading.set(true);
    return this.oryService.getSession().pipe(
      tap(session => this._session.set(session)),
      catchError(() => {
        this._session.set(null);
        return of(null);
      }),
      finalize(() => {
        this._isLoading.set(false);
        this._isInitialized.set(true);
      })
    );
  }

  async getAuthUser(): Promise<AuthUser | null> {
    if (!this._isInitialized()) {
      await firstValueFrom(this.loadSession());
    }
    return this.user();
  }

  logout(): Observable<void> {
    return this.oryService.logout().pipe(
      tap(() => {
        this._session.set(null);
        this._isInitialized.set(true);
      })
    );
  }

  /** Push a freshly-acquired session into the signal store (e.g. after a successful login). */
  setSession(session: OrySession | null): void {
    this._session.set(session);
    this._isInitialized.set(true);
  }

  restart(): void {
    this._session.set(null);
    this._isInitialized.set(false);
    this.oryService.clearSessionCache();
    this.oryService.setSessionToken(null);
  }
}
