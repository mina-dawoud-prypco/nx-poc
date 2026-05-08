import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { BulkActionBarComponent } from './components/bulk-action-bar/bulk-action-bar.component';
import { CasesTableComponent } from './components/cases-table/cases-table.component';
import { PipelineTabsComponent } from './components/pipeline-tabs/pipeline-tabs.component';
import { PipelineToolbarComponent } from './components/pipeline-toolbar/pipeline-toolbar.component';
import { CasesService } from './services/cases.service';

@Component({
  selector: 'lib-cases-page',
  standalone: true,
  imports: [PipelineTabsComponent, PipelineToolbarComponent, BulkActionBarComponent, CasesTableComponent],
  templateUrl: './cases-page.component.html',
  styleUrl: './cases-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CasesPageComponent implements OnInit, OnDestroy {
  protected readonly cases = inject(CasesService);

  private readonly clickOutside = () => this.cases.closeDD();

  ngOnInit(): void {
    document.addEventListener('click', this.clickOutside);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.clickOutside);
  }
}
