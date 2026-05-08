import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  VersionCheckService,
  VersionUpdateOverlayComponent,
} from '@prypco/shared-feature-version-check';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, VersionUpdateOverlayComponent],
  template: `
    <router-outlet />
    @if (versionCheck.updateAvailable()) {
      <lib-version-update-overlay />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly versionCheck = inject(VersionCheckService);
}
