import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StatusBadgeComponent, TagBadgeComponent } from '@prypco/internal-processing-widgets';
import { RelativeDatePipe } from '@prypco/shared-util';
import { CasesService } from '../../services/cases.service';

@Component({
  selector: 'lib-cases-table',
  standalone: true,
  imports: [RelativeDatePipe, StatusBadgeComponent, TagBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cases-table.component.html',
  styleUrl: './cases-table.component.scss',
})
export class CasesTableComponent {
  protected readonly cases = inject(CasesService);
}
