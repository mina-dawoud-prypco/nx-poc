import { Route } from '@angular/router';
import { loginOnlyGuard, oryAuthGuard } from '@prypco/shared-auth-ory';

// Default: every route requires auth (`oryAuthGuard` redirects unauthed users to /login).
// Exceptions: `/login` (loginOnlyGuard — authed users skip it) and `/public-page`
// (no guard at all, fully public).
export const appRoutes: Route[] = [
  // Public — no auth required.
  {
    path: 'public-page',
    loadComponent: () => import('./pages/public-page.component').then(m => m.PublicPageComponent),
  },

  // Auth.
  {
    path: 'login',
    loadChildren: () => import('@prypco/shared-feature-login').then(m => m.LOGIN_ROUTES),
    canActivate: [loginOnlyGuard],
  },

  // Protected.
  {
    path: 'about',
    loadComponent: () => import('./pages/about.component').then(m => m.AboutComponent),
    canActivate: [oryAuthGuard],
  },
  {
    path: 'account',
    loadComponent: () => import('./pages/account.component').then(m => m.AccountComponent),
    canActivate: [oryAuthGuard],
  },

  // Landing — protected, so unauthed visitors are redirected to /login immediately.
  // Must come last because '' would otherwise match before the explicit paths above.
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/landing.component').then(m => m.LandingComponent),
    canActivate: [oryAuthGuard],
  },
];
