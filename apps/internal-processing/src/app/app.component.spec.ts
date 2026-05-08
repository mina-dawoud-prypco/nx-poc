import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppEnvConfig, provideAppEnv } from '@prypco/shared-env';
import { AppComponent } from './app.component';

const testEnv: AppEnvConfig = {
  production: false,
  appName: 'internal-processing-test',
  apiBaseUrls: [],
  ory: { baseUrl: '/user/ory', apiBaseUrl: '/user/ory-api' },
  auth: {
    flowType: 'browser',
    postLoginRedirect: '/',
    loginRedirect: '/login',
    publicPaths: [],
    brandName: 'Internal Processing',
  },
  datadog: null,
  amplitude: null,
  versionCheck: null,
};

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), provideHttpClient(), provideAppEnv(testEnv)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
