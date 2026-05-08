import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from '@prypco/shared-ui-core';
import { VersionCheckService } from './version-check.service';

@Component({
  selector: 'lib-version-update-overlay',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './version-update-overlay.component.html',
  styleUrl: './version-update-overlay.component.scss',
})
export class VersionUpdateOverlayComponent {
  private readonly versionCheck = inject(VersionCheckService);

  protected async handleReload(): Promise<void> {
    this.versionCheck.acknowledge();

    if ('caches' in window) {
      try {
        const names = await caches.keys();
        await Promise.all(names.map(name => caches.delete(name)));
      } catch (error) {
        console.error('VersionCheck: cache clear failed', error);
      }
    }

    window.location.reload();
  }
}
