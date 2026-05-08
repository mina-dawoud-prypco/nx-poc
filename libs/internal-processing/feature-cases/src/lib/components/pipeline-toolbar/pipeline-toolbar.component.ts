import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CasesService } from '../../services/cases.service';

@Component({
  selector: 'lib-pipeline-toolbar',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pipeline-toolbar.component.html',
  styleUrl: './pipeline-toolbar.component.scss',
})
export class PipelineToolbarComponent {
  protected readonly cases = inject(CasesService);

  get search(): string { return this.cases.filters().search; }
  set search(v: string) { this.cases.updateFilters({ search: v }); }

  get bank(): string { return this.cases.filters().bank; }
  set bank(v: string) { this.cases.updateFilters({ bank: v }); }

  get status(): string { return this.cases.filters().status; }
  set status(v: string) { this.cases.updateFilters({ status: v }); }

  get tag(): string { return this.cases.filters().tag; }
  set tag(v: string) { this.cases.updateFilters({ tag: v }); }
}
