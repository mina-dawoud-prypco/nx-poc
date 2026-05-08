export interface OryEnvConfig {
  baseUrl: string;
  apiBaseUrl: string;
}

export type AuthFlowType = 'browser' | 'api';

export interface DatadogConfig {
  applicationId: string;
  clientToken: string;
  /** Datadog site, e.g. 'datadoghq.eu' or 'datadoghq.com'. */
  site: string;
  service: string;
  env: string;
  version: string;
}

export interface AmplitudeConfig {
  apiKey: string;
  defaultTracking: {
    sessions?: boolean;
    pageViews?: boolean;
    formInteractions?: boolean;
    fileDownloads?: boolean;
  };
}

export interface VersionCheckConfig {
  /** Path the running app polls relative to its own origin. Typically '/version.txt'. */
  versionFilePath: string;
  /** Polling interval in milliseconds. BrokerHub uses 60_000. */
  intervalMs: number;
}

export interface AppEnvConfig {
  production: boolean;
  appName: string;
  /** Base URLs whose requests should carry auth (cookies in browser flow, Bearer in API flow). */
  apiBaseUrls: string[];
  ory: OryEnvConfig;
  auth: {
    flowType: AuthFlowType;
    /** Path navigated to after a successful login. */
    postLoginRedirect: string;
    /** Path navigated to when an unauthenticated user hits a protected route. */
    loginRedirect: string;
    /** URL substrings that mark a route as public (no session load). */
    publicPaths: string[];
    /** Brand name shown next to the logo on the login page. */
    brandName: string;
    /** Optional banner image URL override. Defaults to the lib's bundled auth-banner.webp. */
    loginBannerUrl?: string;
  };
  /** Datadog RUM + Logs config. `null` disables instrumentation entirely. */
  datadog: DatadogConfig | null;
  /** Amplitude analytics config. `null` disables event tracking. */
  amplitude: AmplitudeConfig | null;
  /** Version-check polling config. `null` disables the overlay (and the polling). */
  versionCheck: VersionCheckConfig | null;
}
