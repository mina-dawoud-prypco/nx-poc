import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';

const OTP_LENGTH = 6;

@Component({
  selector: 'lib-otp-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './otp-input.component.html',
  styleUrl: './otp-input.component.scss',
})
export class OtpInputComponent implements AfterViewInit {
  readonly disabled = input(false);
  readonly hasError = input(false);
  readonly errorMessage = input('');

  readonly otpComplete = output<string>();
  readonly otpChange = output<string>();

  protected readonly otpInputs = viewChildren<ElementRef<HTMLInputElement>>('otpInput');

  protected readonly digits = signal<string[]>(Array(OTP_LENGTH).fill(''));
  protected readonly otpIndexes = computed(() => Array.from({ length: OTP_LENGTH }, (_, i) => i));

  ngAfterViewInit(): void {
    this.focusFirstInput();
  }

  protected onDigitInput(event: Event, index: number): void {
    const target = event.target as HTMLInputElement;
    const value = target.value.replace(/\D/g, '');

    target.value = value;

    if (value.length > 1) {
      this.handlePastedValue(value, index);
      return;
    }

    const currentDigits = [...this.digits()];
    currentDigits[index] = value;
    this.digits.set(currentDigits);

    const otpValue = currentDigits.join('');
    this.otpChange.emit(otpValue);

    if (value && index < OTP_LENGTH - 1) {
      this.otpInputs()[index + 1]?.nativeElement.focus();
    }

    if (otpValue.length === OTP_LENGTH) {
      this.otpComplete.emit(otpValue);
    }
  }

  protected onKeyDown(event: KeyboardEvent, index: number): void {
    const target = event.target as HTMLInputElement;
    const inputs = this.otpInputs();

    if (event.key === 'Backspace' || event.key === 'Delete') {
      const currentDigits = [...this.digits()];

      if (target.value) {
        currentDigits[index] = '';
        this.digits.set(currentDigits);
        this.otpChange.emit(currentDigits.join(''));
      } else if (index > 0) {
        inputs[index - 1]?.nativeElement.focus();
        currentDigits[index - 1] = '';
        this.digits.set(currentDigits);
        this.otpChange.emit(currentDigits.join(''));
      }

      event.preventDefault();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputs[index - 1]?.nativeElement.focus();
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputs[index + 1]?.nativeElement.focus();
    } else if (event.key === 'Tab' || event.metaKey || event.ctrlKey) {
      return;
    } else if (!/^\d$/.exec(event.key)) {
      event.preventDefault();
    }
  }

  protected onPaste(event: ClipboardEvent, index: number): void {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text') ?? '';
    this.handlePastedValue(pastedData, index);
  }

  private handlePastedValue(value: string, startIndex: number): void {
    const digits = value.replace(/\D/g, '').split('').slice(0, OTP_LENGTH);
    const currentDigits = [...this.digits()];

    for (let i = 0; i < digits.length && startIndex + i < OTP_LENGTH; i++) {
      currentDigits[startIndex + i] = digits[i];
    }

    this.digits.set(currentDigits);
    const otpValue = currentDigits.join('');
    this.otpChange.emit(otpValue);

    const lastFilledIndex = Math.min(startIndex + digits.length - 1, OTP_LENGTH - 1);
    const nextEmptyIndex = currentDigits.findIndex((digit, i) => i > lastFilledIndex && !digit);
    const focusIndex =
      nextEmptyIndex !== -1 ? nextEmptyIndex : Math.min(lastFilledIndex + 1, OTP_LENGTH - 1);

    setTimeout(() => {
      this.otpInputs()[focusIndex]?.nativeElement.focus();
    }, 0);

    if (otpValue.length === OTP_LENGTH) {
      this.otpComplete.emit(otpValue);
    }
  }

  clear(): void {
    this.digits.set(Array(OTP_LENGTH).fill(''));
    this.otpChange.emit('');
    this.focusFirstInput();
  }

  private focusFirstInput(): void {
    setTimeout(() => {
      this.otpInputs()[0]?.nativeElement.focus();
    }, 0);
  }
}
