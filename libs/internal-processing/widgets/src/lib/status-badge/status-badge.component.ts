import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { STATUS_STYLES } from '@prypco/internal-processing-domain';

@Component({
  selector: 'lib-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-badge.component.html',
  styles: [`
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 22px;
      padding: 0 9px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
    }
    .status-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      flex-shrink: 0;
    }
  `],
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();

  protected readonly style = computed(() => STATUS_STYLES[this.status()] ?? STATUS_STYLES['Nurturing']);
}
