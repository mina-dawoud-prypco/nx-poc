import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { APP_ENV } from '@prypco/shared-env';
import { AuthService } from '../services/auth.service';
import { OryService } from '../services/ory.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const env = inject(APP_ENV);
  const ory = inject(OryService);
  const auth = inject(AuthService);

  const isApiCall = env.apiBaseUrls.some(base => req.url.startsWith(base));
  let authReq = req;

  if (isApiCall) {
    if (ory.isBrowserFlow()) {
      authReq = req.clone({ withCredentials: true });
    } else {
      const token = ory.getSessionToken();
      if (token) {
        authReq = req.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
          withCredentials: false,
        });
      }
    }
  }

  return next(authReq).pipe(
    catchError(error => {
      if (isApiCall && (error?.status === 401 || error?.status === 403)) {
        if (ory.isApiFlow()) ory.setSessionToken(null);
        auth.restart();
      }
      return throwError(() => error);
    })
  );
};
