import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CasesService } from '../../services/cases.service';

@Component({
  selector: 'lib-bulk-action-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bulk-action-bar.component.html',
  styleUrl: './bulk-action-bar.component.scss',
})
export class BulkActionBarComponent {
  protected readonly cases = inject(CasesService);
}
