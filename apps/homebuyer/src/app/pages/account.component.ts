import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@prypco/shared-auth-ory';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="account">
      <h1>Your account</h1>
      <p>This page is gated by <code>oryAuthGuard</code>. You're seeing it because the session is active.</p>
      @if (auth.user(); as user) {
        <p class="user-line">Signed in as <strong>{{ user.email }}</strong></p>
      }
      <a routerLink="/" class="back">← Home</a>
    </section>
  `,
  styles: [`
    .account {
      max-width: 720px;
      margin: 0 auto;
      padding: var(--space-12) var(--space-6);
    }
    h1 { font-size: var(--font-size-xxl); margin-bottom: var(--space-3); color: var(--color-text-primary); }
    p { color: var(--color-text-secondary); margin-bottom: var(--space-3); }
    code { background: var(--color-bg-canvas); padding: 2px 6px; border-radius: var(--radius-sm); font-family: var(--font-family-mono); font-size: 0.9em; }
    .user-line { color: var(--color-text-primary); }
    .back { color: var(--color-brand); text-decoration: none; }
    .back:hover { text-decoration: underline; }
  `],
})
export class AccountComponent {
  protected readonly auth = inject(AuthService);
}
