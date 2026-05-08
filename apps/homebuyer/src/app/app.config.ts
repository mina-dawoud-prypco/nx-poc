import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAmplitude } from '@prypco/shared-amplitude';
import { provideAuthOry } from '@prypco/shared-auth-ory';
import { provideDatadog } from '@prypco/shared-datadog';
import { provideAppEnv } from '@prypco/shared-env';
import { provideVersionCheck } from '@prypco/shared-feature-version-check';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes, withComponentInputBinding()),
    provideAppEnv(environment),
    provideAuthOry(),
    provideDatadog(),
    provideAmplitude(),
    provideVersionCheck(),
    // No PrimeNG / animations — homebuyer is bespoke UI only. Add
    // `provideAnimationsAsync()` here if a non-PrimeNG need for animations
    // arises later (e.g. Angular Material / Angular Animations directly).
  ],
};
