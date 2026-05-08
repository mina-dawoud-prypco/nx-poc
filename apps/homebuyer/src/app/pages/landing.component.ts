import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <h1>Find your next home with Prypco</h1>
      <p>Public landing page — no auth required.</p>
      <div class="actions">
        <a routerLink="/about" class="btn-link">About</a>
        <a routerLink="/login" class="btn-primary">Sign in</a>
        <a routerLink="/account" class="btn-link">My account</a>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      max-width: 720px;
      margin: 0 auto;
      padding: var(--space-12) var(--space-6);
      text-align: center;
    }
    h1 { font-size: var(--font-size-xxl); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    p { color: var(--color-text-secondary); margin-bottom: var(--space-6); }
    .actions { display: flex; gap: var(--space-3); justify-content: center; flex-wrap: wrap; }
    .btn-link, .btn-primary {
      padding: var(--space-3) var(--space-5);
      border-radius: var(--radius-sm);
      text-decoration: none;
      font-weight: 500;
    }
    .btn-link { color: var(--color-brand); border: 1px solid transparent; }
    .btn-link:hover { background: var(--color-brand-soft); }
    .btn-primary { background: var(--color-brand); color: var(--color-text-inverse); }
    .btn-primary:hover { background: var(--color-brand-strong); }
  `],
})
export class LandingComponent {}
