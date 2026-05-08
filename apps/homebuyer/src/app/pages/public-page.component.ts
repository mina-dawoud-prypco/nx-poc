import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-public-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="page">
      <p class="welcome">welcome to your public page</p>
    </main>
  `,
  styles: [`
    .page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-6);
    }
    .welcome {
      margin: 0;
      font-weight: 700;
      font-size: var(--font-size-xxl);
      color: var(--color-text-primary);
      text-align: center;
    }
  `],
})
export class PublicPageComponent {}
