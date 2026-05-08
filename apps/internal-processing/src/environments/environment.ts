import { AppEnvConfig } from '@prypco/shared-env';

// Dev URLs are relative — the dev server proxies them to red.api.prypco.com
// (see apps/internal-processing/proxy.conf.json). This makes Ory same-origin
// in dev, so its session/CSRF cookies are first-party and survive Chrome's
// third-party cookie blocking (incognito + default settings).
//
// If you need to run without the proxy, flip auth.flowType to 'api' to skip
// cookies entirely (Bearer token in localStorage instead).
export const environment: AppEnvConfig = {
  production: false,
  appName: 'internal-processing',
  apiBaseUrls: ['/instamortgage/api'],
  ory: {
    baseUrl: '/user/ory',
    apiBaseUrl: '/user/ory-api',
  },
  auth: {
    flowType: 'browser',
    postLoginRedirect: '/cases',
    loginRedirect: '/login',
    publicPaths: ['/login'],
    brandName: 'Internal Processing',
  },
  // Disabled in dev so we don't pollute production telemetry. Flip to a real
  // config block once a dev Datadog tenant is provisioned.
  datadog: null,
  // Same — switch to { apiKey: '…', defaultTracking: {…} } when a dev project
  // exists in Amplitude.
  amplitude: null,
  versionCheck: { versionFilePath: '/version.txt', intervalMs: 60_000 },
};
