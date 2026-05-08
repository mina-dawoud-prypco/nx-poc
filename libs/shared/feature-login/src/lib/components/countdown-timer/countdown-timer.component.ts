import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

@Component({
  selector: 'lib-countdown-timer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './countdown-timer.component.html',
  styleUrl: './countdown-timer.component.scss',
})
export class CountdownTimerComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly initialSeconds = input(60);
  readonly autoStart = input(true);
  readonly expiredText = input<string>('Expired');

  readonly expired = output<void>();
  readonly tick = output<number>();

  readonly timeRemaining = signal(0);
  readonly isRunning = signal(false);
  readonly hasStarted = signal(false);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  readonly formattedTime = computed(() => {
    const total = this.timeRemaining();
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  });

  constructor() {
    effect(() => {
      if (this.autoStart() && !this.hasStarted()) {
        this.start();
        this.hasStarted.set(true);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.stop();
    });
  }

  start(): void {
    if (this.isRunning()) {
      return;
    }

    this.timeRemaining.set(this.initialSeconds());
    this.isRunning.set(true);

    this.intervalId = setInterval(() => {
      const current = this.timeRemaining();
      const newTime = current - 1;

      if (newTime <= 0) {
        this.timeRemaining.set(0);
        this.stop();
        this.expired.emit();
        return;
      }

      this.timeRemaining.set(newTime);
      this.tick.emit(newTime);
    }, 1000);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning.set(false);
  }

  reset(): void {
    this.stop();
    this.timeRemaining.set(this.initialSeconds());
  }

  restart(): void {
    this.reset();
    this.hasStarted.set(false);
    this.start();
    this.hasStarted.set(true);
  }
}
