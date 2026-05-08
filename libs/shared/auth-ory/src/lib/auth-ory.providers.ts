import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './interceptors/auth.interceptor';
import { provideAuthInitializer } from './initializers/auth.initializer';

/**
 * Convenience provider that wires:
 *  - HttpClient with `withFetch` and the auth interceptor
 *  - Non-blocking session bootstrap initializer
 *
 * App-level usage (`app.config.ts`):
 *   providers: [
 *     provideAppEnv(environment),
 *     provideAuthOry(),
 *     ...
 *   ]
 *
 * Apps that already register `provideHttpClient` should call `provideAuthOry({ httpClient: false })`
 * and add `withInterceptors([authInterceptor])` to their own HttpClient setup.
 */
export interface AuthOryOptions {
  httpClient?: boolean;
}

export function provideAuthOry(options: AuthOryOptions = {}): EnvironmentProviders {
  const includeHttpClient = options.httpClient !== false;
  return makeEnvironmentProviders([
    ...(includeHttpClient
      ? [provideHttpClient(withFetch(), withInterceptors([authInterceptor]))]
      : []),
    provideAuthInitializer(),
  ]);
}
