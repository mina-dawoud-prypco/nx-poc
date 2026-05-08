import { Route } from '@angular/router';

export const LOGIN_ROUTES: Route[] = [
  {
    path: '',
    title: 'Login',
    loadComponent: () =>
      import('./login-page.component').then(m => m.LoginPageComponent),
  },
];
