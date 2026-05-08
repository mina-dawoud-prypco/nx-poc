import { InjectionToken, Provider } from '@angular/core';
import { AppEnvConfig } from './env.types';

export const APP_ENV = new InjectionToken<AppEnvConfig>('APP_ENV');

export function provideAppEnv(env: AppEnvConfig): Provider {
  return { provide: APP_ENV, useValue: env };
}
