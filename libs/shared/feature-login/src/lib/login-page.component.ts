import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ERROR_MESSAGES, AuthService, LoginFlowService } from '@prypco/shared-auth-ory';
import { APP_ENV } from '@prypco/shared-env';
import { ButtonComponent, InputComponent } from '@prypco/shared-ui-core';
import { MaskEmailPipe } from '@prypco/shared-util';
import { CountdownTimerComponent } from './components/countdown-timer/countdown-timer.component';
import { OtpInputComponent } from './components/otp-input/otp-input.component';

/**
 * Login page mirroring the broker-hub UX:
 *   1. email step → OTP request
 *   2. OTP step (6-digit auto-submit + countdown + resend)
 *   3. success → redirect to APP_ENV.auth.postLoginRedirect
 *
 * State is signal-based (driven by `LoginFlowService`); no NgRx.
 */
@Component({
  selector: 'lib-login-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    InputComponent,
    ButtonComponent,
    OtpInputComponent,
    CountdownTimerComponent,
    MaskEmailPipe,
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly env = inject(APP_ENV);
  protected readonly loginFlow = inject(LoginFlowService);
  protected readonly auth = inject(AuthService);

  protected readonly otpInputComponent = viewChild<OtpInputComponent>('otpInput');
  protected readonly timerComponent = viewChild<CountdownTimerComponent>('timer');

  protected readonly loginStep = this.loginFlow.step;
  protected readonly isLoading = this.loginFlow.isLoading;
  protected readonly currentFlow = this.loginFlow.currentFlow;
  protected readonly isAuthenticated = this.auth.isAuthenticated;

  protected readonly brandName = computed(() => this.env.auth.brandName);
  protected readonly bannerUrl = computed(
    () => this.env.auth.loginBannerUrl ?? '/assets/login/auth-banner.webp'
  );

  protected readonly loginForm: FormGroup;

  protected readonly otpCode = signal('');
  protected readonly canResendOtp = signal<boolean>(false);
  protected readonly showEmailError = signal<boolean>(false);
  protected readonly emailErrorMessage = signal<string>('');
  protected readonly showOtpError = signal<boolean>(false);
  protected readonly otpErrorMessage = signal<string>('');

  constructor() {
    this.loginForm = this.fb.group({
      // eslint-disable-next-line @typescript-eslint/unbound-method
      email: ['', [Validators.required, Validators.email]],
    });

    this.initLoginFlow();

    // If user becomes unauthenticated mid-flow without an active flow, restart it.
    effect(() => {
      const isAuthenticated = this.isAuthenticated();
      const hasFlow = this.currentFlow();
      if (!isAuthenticated && !hasFlow) {
        this.loginFlow
          .initializeLoginFlow()
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            error: err => console.error(ERROR_MESSAGES.FAILED_LOGIN_FLOW_INIT, err),
          });
      }
    });

    // Redirect to the app's post-login destination when the session arrives.
    effect(() => {
      if (this.isAuthenticated()) {
        this.router.navigateByUrl(this.env.auth.postLoginRedirect);
      }
    });

    // Map flow-level error to per-step error UI.
    effect(() => {
      const errorMsg = this.loginFlow.error();
      const step = this.loginStep();

      if (errorMsg) {
        if (
          errorMsg === 'ACCOUNT_NOT_FOUND' ||
          (errorMsg === ERROR_MESSAGES.FAILED_OTP_ERROR && step === 'email') ||
          errorMsg === ERROR_MESSAGES.VALID_EMAIL_TO_EXISTING_ACCOUNT
        ) {
          this.showEmailError.set(true);
          this.emailErrorMessage.set(ERROR_MESSAGES.VALID_EMAIL_TO_EXISTING_ACCOUNT);
          return;
        }
        if (step === 'email') {
          this.showEmailError.set(true);
          this.emailErrorMessage.set(errorMsg);
        } else if (step === 'otp') {
          this.showOtpError.set(true);
          this.otpErrorMessage.set(errorMsg);
        }
      } else {
        this.showEmailError.set(false);
        this.showOtpError.set(false);
      }
    });
  }

  protected onSubmitEmail(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      return;
    }

    this.showEmailError.set(false);
    const email = this.loginForm.get('email')?.value;

    this.loginFlow
      .submitEmail(email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected onOtpComplete(code: string): void {
    this.otpCode.set(code);
    this.submitOtp(code);
  }

  protected onOtpChange(code: string): void {
    this.otpCode.set(code);
    if (this.showOtpError()) {
      this.showOtpError.set(false);
      this.loginFlow.clearError();
    }
  }

  protected onSubmitOtp(): void {
    const code = this.otpCode();
    if (code.length !== 6 || this.isLoading()) {
      return;
    }
    this.submitOtp(code);
  }

  protected onTimerExpired(): void {
    this.canResendOtp.set(true);
  }

  protected resendOtp(): void {
    if (!this.canResendOtp() || this.isLoading()) {
      return;
    }

    const email = this.loginForm.get('email')?.value;
    this.canResendOtp.set(false);
    this.showOtpError.set(false);
    this.otpCode.set('');

    this.otpInputComponent()?.clear();
    this.timerComponent()?.restart();

    this.loginFlow
      .resendLoginOtp(email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          this.canResendOtp.set(true);
          this.timerComponent()?.stop();
        },
      });
  }

  protected goBackToEmail(): void {
    this.otpCode.set('');
    this.showOtpError.set(false);
    this.showEmailError.set(false);
    this.initLoginFlow();
  }

  protected get emailControl() {
    return this.loginForm.get('email');
  }

  protected get emailErrorText(): string {
    const control = this.emailControl;
    if (!control) return '';

    if (this.showEmailError()) {
      return this.emailErrorMessage();
    }

    if (control.touched && !control.pristine) {
      if (control.errors?.['required']) {
        return 'Email is required';
      }
      if (control.errors?.['email']) {
        return 'Please enter a valid email address';
      }
    }

    return '';
  }

  private submitOtp(code: string): void {
    this.showOtpError.set(false);

    this.loginFlow
      .submitOtpCode(code)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          this.showOtpError.set(true);
          this.otpErrorMessage.set(ERROR_MESSAGES.INVALID_OTP_ERROR);
        },
      });
  }

  private initLoginFlow(): void {
    this.loginFlow
      .initializeLoginFlow()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: err => console.error(ERROR_MESSAGES.FAILED_LOGIN_FLOW_INIT, err),
      });
  }
}
