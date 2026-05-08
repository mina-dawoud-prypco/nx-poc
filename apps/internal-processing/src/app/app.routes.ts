import { Route } from '@angular/router';
import { loginOnlyGuard, oryAuthGuard } from '@prypco/shared-auth-ory';

export const appRoutes: Route[] = [
  {
    path: 'login',
    loadChildren: () =>
      import('@prypco/shared-feature-login').then(m => m.LOGIN_ROUTES),
    canActivate: [loginOnlyGuard],
  },
  {
    path: 'cases',
    loadChildren: () =>
      import('@prypco/internal-processing-feature-cases').then(m => m.CASES_ROUTES),
    canActivate: [oryAuthGuard],
  },
  { path: '', pathMatch: 'full', redirectTo: 'cases' },
];
