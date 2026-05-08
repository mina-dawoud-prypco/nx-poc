import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PIPELINE_TABS } from '@prypco/internal-processing-domain';
import { CasesService } from '../../services/cases.service';

@Component({
  selector: 'lib-pipeline-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-tabs.component.html',
  styleUrl: './pipeline-tabs.component.scss',
})
export class PipelineTabsComponent {
  protected readonly cases = inject(CasesService);
  protected readonly tabs = PIPELINE_TABS;
}
