import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TAG_COLOR_MAP, TAG_PALETTE } from '@prypco/internal-processing-domain';

@Component({
  selector: 'lib-tag-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tag-badge.component.html',
  styles: [`
    .tag-badge {
      display: inline-flex;
      align-items: center;
      height: 20px;
      padding: 0 8px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
    }
  `],
})
export class TagBadgeComponent {
  readonly tag = input.required<string>();

  protected readonly color = computed(() => TAG_COLOR_MAP[this.tag()] ?? TAG_PALETTE[0]);
}
