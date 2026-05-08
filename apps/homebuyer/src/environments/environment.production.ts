import { AppEnvConfig } from '@prypco/shared-env';

export const environment: AppEnvConfig = {
  production: true,
  appName: 'homebuyer',
  apiBaseUrls: ['https://api.prypco.com/instamortgage/api'],
  ory: {
    baseUrl: 'https://api.prypco.com/user/ory',
    apiBaseUrl: 'https://api.prypco.com/user/ory-api',
  },
  auth: {
    flowType: 'browser',
    postLoginRedirect: '/account',
    loginRedirect: '/login',
    publicPaths: ['/login', '/public-page'],
    brandName: 'Homebuyer',
  },
  datadog: null,
  amplitude: null,
  versionCheck: { versionFilePath: '/version.txt', intervalMs: 60_000 },
};
