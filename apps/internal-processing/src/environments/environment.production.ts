import { AppEnvConfig } from '@prypco/shared-env';

export const environment: AppEnvConfig = {
  production: true,
  appName: 'internal-processing',
  apiBaseUrls: ['https://api.prypco.com/instamortgage/api'],
  ory: {
    baseUrl: 'https://api.prypco.com/user/ory',
    apiBaseUrl: 'https://api.prypco.com/user/ory-api',
  },
  auth: {
    flowType: 'browser',
    postLoginRedirect: '/cases',
    loginRedirect: '/login',
    publicPaths: ['/login'],
    brandName: 'Internal Processing',
  },
  // Fill in real keys once Datadog and Amplitude apps are provisioned for production.
  datadog: null,
  amplitude: null,
  versionCheck: { versionFilePath: '/version.txt', intervalMs: 60_000 },
};
