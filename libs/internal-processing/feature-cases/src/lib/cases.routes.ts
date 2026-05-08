import { Route } from '@angular/router';

export const CASES_ROUTES: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./cases-page.component').then(m => m.CasesPageComponent),
  },
];
