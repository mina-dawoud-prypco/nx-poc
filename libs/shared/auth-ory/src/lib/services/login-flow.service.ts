import { Injectable, inject, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, finalize, shareReplay, switchMap, tap } from 'rxjs/operators';
import { ACCOUNT_NOT_EXIST_ID } from '../constants/ory';
import { ERROR_MESSAGES } from '../constants/error-messages';
import { OryLoginFlow, OrySession } from '../interfaces/ory.interface';
import { getNodeValue } from '../utils/ory.helpers';
import { AuthService } from './auth.service';
import { OryService } from './ory.service';

export type LoginStep = 'idle' | 'email' | 'otp';

/**
 * Signal-based equivalent of PrypcoBrokerHub's `OryFacadeService` login methods.
 * Replaces the NgRx auth slice — same behavior, same anti-enumeration handling,
 * same error mapping. The login UI subscribes to the signals directly.
 */
@Injectable({ providedIn: 'root' })
export class LoginFlowService {
  private readonly oryService = inject(OryService);
  private readonly auth = inject(AuthService);

  private readonly _step = signal<LoginStep>('idle');
  private readonly _isLoading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _currentFlow = signal<OryLoginFlow | null>(null);

  readonly step = this._step.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly currentFlow = this._currentFlow.asReadonly();

  // Concurrent callers (e.g. LoginPageComponent's constructor + its effect both
  // firing before the first request resolves) share the same in-flight observable.
  // Mirrors PrypcoBrokerHub's `exhaustMap` Subject pattern in OryFacadeService.
  private flowInit$: Observable<OryLoginFlow> | null = null;

  initializeLoginFlow(): Observable<OryLoginFlow> {
    if (this.flowInit$) return this.flowInit$;

    this._isLoading.set(true);
    this._error.set(null);

    this.flowInit$ = this.oryService.startLogin().pipe(
      switchMap(flowId => this.oryService.getLoginFlow(flowId)),
      tap(flow => {
        this._currentFlow.set(flow);
        this._step.set('email');
        this._isLoading.set(false);
      }),
      catchError(error => {
        this._error.set(ERROR_MESSAGES.FAILED_LOGIN_FLOW_INIT);
        this._isLoading.set(false);
        return throwError(() => error);
      }),
      finalize(() => { this.flowInit$ = null; }),
      shareReplay(1)
    );
    return this.flowInit$;
  }

  submitEmail(email: string): Observable<OryLoginFlow> {
    const currentFlow = this._currentFlow();
    if (!currentFlow) {
      return throwError(() => new Error(ERROR_MESSAGES.NO_ACTIVE_LOGIN_FLOW));
    }

    this._isLoading.set(true);
    this._error.set(null);

    const body: Record<string, unknown> = {
      method: 'code',
      identifier: email,
    };

    if (this.oryService.isBrowserFlow()) {
      const csrfToken = getNodeValue(currentFlow.ui?.nodes, 'csrf_token');
      if (csrfToken) {
        body['csrf_token'] = csrfToken;
      }
    }

    return this.oryService.updateLoginFlow(currentFlow.id, body).pipe(
      switchMap(() => this.oryService.getLoginFlow(currentFlow.id)),
      tap(flow => {
        if (this.oryService.isBrowserFlow() && !flow.csrfToken) {
          flow.csrfToken = getNodeValue(flow.ui?.nodes, 'csrf_token') ?? '';
        }
        this._currentFlow.set(flow);
        this._step.set('otp');
        this._isLoading.set(false);
      }),
      catchError(error => {
        // The Ory `updateLoginFlow` endpoint returns 400 with a valid flow body
        // when the email step succeeds with an unknown account (anti-enumeration).
        // Detect that shape and proceed to the OTP step anyway.
        const errorResponse = error?.error ?? error?.response?.data;

        const isB2CNonExistingEmailFlow =
          errorResponse?.ui?.messages?.[0]?.id === ACCOUNT_NOT_EXIST_ID;

        if (isB2CNonExistingEmailFlow) {
          this._error.set(ERROR_MESSAGES.FAILED_OTP_ERROR);
          this._isLoading.set(false);
          return of({} as OryLoginFlow);
        }

        const isValidFlow =
          errorResponse?.id &&
          errorResponse?.ui &&
          (errorResponse?.state === 'sent_email' || errorResponse?.state === 'choose_method');

        if (isValidFlow) {
          const flow = errorResponse as OryLoginFlow;
          if (this.oryService.isBrowserFlow()) {
            flow.csrfToken = getNodeValue(flow.ui?.nodes, 'csrf_token') ?? '';
          }
          this._currentFlow.set(flow);
          this._step.set('otp');
          this._isLoading.set(false);
          return of(flow);
        }

        this._error.set(ERROR_MESSAGES.FAILED_OTP_ERROR);
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  submitOtpCode(code: string): Observable<OrySession | null> {
    const currentFlow = this._currentFlow();
    if (!currentFlow) {
      return throwError(() => new Error(ERROR_MESSAGES.NO_ACTIVE_LOGIN_FLOW));
    }

    this._isLoading.set(true);
    this._error.set(null);

    const identifier = getNodeValue(currentFlow.ui?.nodes, 'identifier') ?? '';
    const body: Record<string, unknown> = {
      method: 'code',
      identifier,
      code,
    };

    if (this.oryService.isBrowserFlow()) {
      const csrfToken = getNodeValue(currentFlow.ui?.nodes, 'csrf_token');
      if (csrfToken) {
        body['csrf_token'] = csrfToken;
      }
    }

    return this.oryService.updateLoginFlow(currentFlow.id, body).pipe(
      switchMap(() => this.oryService.getSession()),
      tap(session => {
        if (session) {
          this.auth.setSession(session);
          this._step.set('idle');
          this._isLoading.set(false);
          this._error.set(null);
        }
      }),
      catchError(error => {
        const errorResponse = error?.error ?? error?.response?.data;
        const errorCode = error?.code ?? error?.response?.code;

        if (errorCode === 410) {
          this._error.set(ERROR_MESSAGES.EXPIRED_OTP_ERROR);
          this._isLoading.set(false);
          return throwError(() => error);
        }

        const hasAccountError = errorResponse?.ui?.messages?.some(
          (msg: { id: number; type: string }) => msg.id === ACCOUNT_NOT_EXIST_ID && msg.type === 'error'
        );

        if (hasAccountError) {
          this._error.set(ERROR_MESSAGES.VALID_EMAIL_TO_EXISTING_ACCOUNT);
          this._step.set('email');
          this._isLoading.set(false);
          return throwError(() => new Error('Account not found'));
        }

        this._error.set(ERROR_MESSAGES.INVALID_OTP_ERROR);
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  resendLoginOtp(email: string): Observable<OryLoginFlow> {
    const currentFlow = this._currentFlow();
    if (!currentFlow) {
      return throwError(() => new Error(ERROR_MESSAGES.NO_ACTIVE_LOGIN_FLOW));
    }

    this._isLoading.set(true);
    this._error.set(null);

    const body: Record<string, unknown> = {
      method: 'code',
      identifier: email,
      resend: 'code',
    };

    if (this.oryService.isBrowserFlow()) {
      const csrfToken = getNodeValue(currentFlow.ui?.nodes, 'csrf_token');
      if (csrfToken) {
        body['csrf_token'] = csrfToken;
      }
    }

    return this.oryService.updateLoginFlow(currentFlow.id, body).pipe(
      switchMap(() => this.oryService.getLoginFlow(currentFlow.id)),
      tap(flow => {
        if (this.oryService.isBrowserFlow() && !flow.csrfToken) {
          flow.csrfToken = getNodeValue(flow.ui?.nodes, 'csrf_token') ?? '';
        }
        this._currentFlow.set(flow);
        this._isLoading.set(false);
      }),
      catchError(error => {
        this._error.set(ERROR_MESSAGES.FAILED_OTP_ERROR);
        this._isLoading.set(false);
        return throwError(() => error);
      })
    );
  }

  resetLoginFlow(): void {
    this._step.set('email');
    this._error.set(null);
  }

  clearError(): void {
    this._error.set(null);
  }
}
