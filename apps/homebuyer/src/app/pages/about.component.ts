import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="about">
      <h1>About Prypco</h1>
      <p>Public page — no auth required. Anyone can read this.</p>
      <a routerLink="/" class="back">← Back to home</a>
    </section>
  `,
  styles: [`
    .about {
      max-width: 720px;
      margin: 0 auto;
      padding: var(--space-12) var(--space-6);
    }
    h1 { font-size: var(--font-size-xxl); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    p { color: var(--color-text-secondary); margin-bottom: var(--space-5); }
    .back { color: var(--color-brand); text-decoration: none; }
    .back:hover { text-decoration: underline; }
  `],
})
export class AboutComponent {}
