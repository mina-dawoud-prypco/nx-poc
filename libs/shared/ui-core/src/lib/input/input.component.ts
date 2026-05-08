import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Slim text input with floating label + error message slot.
 * Implements `ControlValueAccessor` so it works with reactive forms (`formControlName`).
 * Theming via design tokens — override `--color-brand`, `--color-text-*`, `--color-border-*`.
 */
@Component({
  selector: 'prypco-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent implements ControlValueAccessor {
  readonly label = input('');
  readonly placeholder = input('');
  readonly type = input<'text' | 'email' | 'password' | 'tel'>('text');
  readonly disabled = input(false);
  readonly errorMessage = input('');
  readonly autocomplete = input<'on' | 'off' | 'email' | 'new-password' | 'current-password'>('on');
  readonly dataTestId = input('');

  readonly valueChange = output<string>();
  readonly fieldBlur = output<void>();

  protected readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  protected readonly modelValue = signal('');
  protected readonly cvaDisabled = signal(false);
  protected readonly focused = signal(false);

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly hasError = computed(() => !!this.errorMessage());
  protected readonly labelElevated = computed(
    () => this.focused() || this.modelValue().trim().length > 0
  );

  // CVA stubs — reassigned via registerOnChange / registerOnTouched.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChangeFn: (value: string) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouchedFn: () => void = () => {};

  writeValue(value: unknown): void {
    this.modelValue.set(value == null ? '' : String(value));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.modelValue.set(value);
    this.onChangeFn(value);
    this.valueChange.emit(value);
  }

  protected onFocus(): void {
    if (this.isDisabled()) return;
    this.focused.set(true);
  }

  protected onBlur(): void {
    if (this.isDisabled()) return;
    this.focused.set(false);
    this.onTouchedFn();
    this.fieldBlur.emit();
  }
}
