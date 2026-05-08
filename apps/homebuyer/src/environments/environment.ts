import { AppEnvConfig } from '@prypco/shared-env';

// Dev URLs are relative — proxied by apps/homebuyer/proxy.conf.json.
// Flip auth.flowType to 'api' to bypass cookies if the proxy isn't an option.
export const environment: AppEnvConfig = {
  production: false,
  appName: 'homebuyer',
  apiBaseUrls: ['/instamortgage/api'],
  ory: {
    baseUrl: '/user/ory',
    apiBaseUrl: '/user/ory-api',
  },
  auth: {
    flowType: 'browser',
    postLoginRedirect: '/account',
    loginRedirect: '/login',
    // Substring matches via String.includes() in the auth initializer.
    // Only routes without `oryAuthGuard` belong here.
    publicPaths: ['/login', '/public-page'],
    brandName: 'Homebuyer',
  },
  datadog: null,
  amplitude: null,
  versionCheck: { versionFilePath: '/version.txt', intervalMs: 60_000 },
};
