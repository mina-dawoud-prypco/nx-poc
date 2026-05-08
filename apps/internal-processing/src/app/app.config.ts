import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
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
    // PrimeNG (internal-processing only) — Aura preset, dark mode toggled via .dark on <html>.
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: { darkModeSelector: '.dark' },
      },
    }),
  ],
};
