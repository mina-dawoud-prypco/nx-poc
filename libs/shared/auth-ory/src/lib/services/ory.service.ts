import { Injectable, inject } from '@angular/core';
import { Configuration, FrontendApi } from '@ory/client-fetch';
import { Observable, from, of, throwError } from 'rxjs';
import { catchError, map, shareReplay, switchMap } from 'rxjs/operators';
import { APP_ENV, AuthFlowType } from '@prypco/shared-env';
import { OryLoginFlow, OrySession } from '../interfaces/ory.interface';

const SESSION_TOKEN_KEY = 'ory_session_token';

/**
 * Low-level wrapper over Ory Kratos `FrontendApi`. Supports two flows:
 * - browser (cookie-based, `credentials: 'include'`)
 * - api (token-based, Bearer header via interceptor)
 *
 * Flow is selected by `APP_ENV.auth.flowType`. Apps that need a different mix
 * should provide a different `APP_ENV` per environment.
 */
@Injectable({ providedIn: 'root' })
export class OryService {
  private readonly env = inject(APP_ENV);

  private readonly browserClient: FrontendApi = new FrontendApi(
    new Configuration({
      basePath: this.env.ory.baseUrl,
      credentials: 'include',
    })
  );

  private readonly apiClient: FrontendApi = new FrontendApi(
    new Configuration({
      basePath: this.env.ory.apiBaseUrl,
      credentials: 'omit',
    })
  );

  private cachedSession$: Observable<OrySession | null> | null = null;

  get flowType(): AuthFlowType {
    return this.env.auth.flowType;
  }

  isBrowserFlow(): boolean {
    return this.flowType === 'browser';
  }

  isApiFlow(): boolean {
    return this.flowType === 'api';
  }

  getSessionToken(): string | null {
    try {
      return localStorage.getItem(SESSION_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  setSessionToken(token: string | null): void {
    try {
      if (token) {
        localStorage.setItem(SESSION_TOKEN_KEY, token);
      } else {
        localStorage.removeItem(SESSION_TOKEN_KEY);
      }
    } catch (error) {
      console.error('Failed to store session token', error);
    }
  }

  getSession(): Observable<OrySession | null> {
    if (this.isApiFlow()) {
      const token = this.getSessionToken();
      if (!token) return of(null);
      return this.getSessionWithToken(token);
    }

    this.cachedSession$ ??= from(this.browserClient.toSession()).pipe(
      map(response => response as unknown as OrySession),
      catchError(() => of(null)),
      shareReplay(1)
    );
    return this.cachedSession$;
  }

  private getSessionWithToken(token: string): Observable<OrySession | null> {
    return from(this.apiClient.toSession({ xSessionToken: token })).pipe(
      map(response => response as unknown as OrySession),
      catchError(() => {
        this.setSessionToken(null);
        return of(null);
      })
    );
  }

  startLogin(returnTo?: string): Observable<string> {
    return this.isBrowserFlow() ? this.startBrowserLogin(returnTo) : this.startApiLogin(returnTo);
  }

  private startBrowserLogin(returnTo?: string): Observable<string> {
    return from(this.browserClient.createBrowserLoginFlow({ returnTo })).pipe(
      map(response => response.id)
    );
  }

  private startApiLogin(returnTo?: string): Observable<string> {
    return from(this.apiClient.createNativeLoginFlow({ returnTo })).pipe(
      map(response => response.id)
    );
  }

  getLoginFlow(flowId: string): Observable<OryLoginFlow> {
    return from(this.client.getLoginFlow({ id: flowId })).pipe(
      map(response => ({ ...(response as unknown as OryLoginFlow), csrfToken: '' }))
    );
  }

  updateLoginFlow(flowId: string, body: Record<string, unknown>): Observable<unknown> {
    return from(
      this.client.updateLoginFlow({
        flow: flowId,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        updateLoginFlowBody: body as any,
      })
    ).pipe(
      catchError((error: unknown) => {
        // @ory/client-fetch throws ResponseError with `.response: Response` (body unparsed).
        // Re-shape it so callers can read `error.response.data` like the legacy axios client.
        const fetchResponse = (error as { response?: unknown })?.response;
        if (fetchResponse instanceof Response) {
          return from(
            fetchResponse
              .clone()
              .json()
              .catch(() => undefined)
          ).pipe(
            switchMap(data =>
              throwError(() =>
                Object.assign(error as object, {
                  response: { data, status: fetchResponse.status, code: fetchResponse.status },
                  code: fetchResponse.status,
                })
              )
            )
          );
        }
        return throwError(() => error);
      }),
      map(response => {
        const data = response as unknown as { session_token?: string };
        if (data?.session_token) {
          this.setSessionToken(data.session_token);
        }
        this.clearSessionCache();
        return data;
      })
    );
  }

  logout(): Observable<void> {
    return this.isBrowserFlow() ? this.logoutBrowser() : this.logoutApi();
  }

  private logoutBrowser(): Observable<void> {
    return from(this.browserClient.createBrowserLogoutFlow()).pipe(
      switchMap(response => from(this.browserClient.updateLogoutFlow({ token: response.logout_token }))),
      map(() => {
        this.clearSessionCache();
        return undefined;
      }),
      catchError(() => {
        this.clearSessionCache();
        return of(undefined);
      })
    );
  }

  private logoutApi(): Observable<void> {
    const token = this.getSessionToken();
    if (!token) {
      this.clearSessionCache();
      return of(undefined);
    }
    return from(this.apiClient.performNativeLogout({ performNativeLogoutBody: { session_token: token } })).pipe(
      map(() => {
        this.setSessionToken(null);
        this.clearSessionCache();
        return undefined;
      }),
      catchError(() => {
        this.setSessionToken(null);
        this.clearSessionCache();
        return of(undefined);
      })
    );
  }

  clearSessionCache(): void {
    this.cachedSession$ = null;
  }

  private get client(): FrontendApi {
    return this.isBrowserFlow() ? this.browserClient : this.apiClient;
  }
}
