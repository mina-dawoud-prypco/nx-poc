import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

@Component({
  selector: 'prypco-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  /** Alias of `variant` for parity with PrypcoBrokerHub's `app-button` API. */
  readonly type = input<ButtonVariant | undefined>(undefined);
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly loadingText = input('');
  readonly fullWidth = input(false);

  protected readonly resolvedVariant = computed<ButtonVariant>(
    () => this.type() ?? this.variant()
  );
  protected readonly isDisabled = computed(() => this.disabled() || this.loading());
}
