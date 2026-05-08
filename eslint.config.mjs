import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist'],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?js$'],
          // External-package isolation rules (`bannedExternalImports`):
          //  - Vendor SDKs (@ory, @datadog, @amplitude) must be consumed via their
          //    shared/* wrapper libs — apps and feature libs import the wrapper, not
          //    the SDK directly. Tag-based bans enforce this at lint time.
          //  - PrimeNG (primeng/*, @primeuix/*) is internal-processing only; banned
          //    on scope:homebuyer to keep the homebuyer bundle slim.
          //  - When a new scope-specific dep is added, ban it on the OTHER scopes.
          //    Cross-cutting deps (@angular/*, rxjs, tslib, zone.js) need no rule.
          depConstraints: [
            // Apps may depend on anything inside their own scope + shared.
            {
              sourceTag: 'scope:internal-processing',
              onlyDependOnLibsWithTags: ['scope:internal-processing', 'scope:shared'],
              bannedExternalImports: ['@ory/*', '@datadog/*', '@amplitude/*'],
            },
            {
              sourceTag: 'scope:homebuyer',
              onlyDependOnLibsWithTags: ['scope:homebuyer', 'scope:shared'],
              bannedExternalImports: ['@ory/*', '@datadog/*', '@amplitude/*', 'primeng/*', '@primeuix/*'],
            },
            // Shared libs cannot reach into app-specific libs.
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared'],
            },
            // Type rules: features compose other features only via routes,
            // so they cannot directly import another feature.
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: ['type:ui', 'type:util', 'type:domain', 'type:data-access'],
            },
            // UI libs are leaf — they shouldn't reach into features or data-access.
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: ['type:ui', 'type:util', 'type:domain'],
            },
            // Domain is pure types/constants — no runtime deps on other layers.
            {
              sourceTag: 'type:domain',
              onlyDependOnLibsWithTags: ['type:domain', 'type:util'],
            },
            // Util is leaf.
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:util'],
            },
            // Data-access can use util/domain but not features or UI.
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: ['type:util', 'type:domain', 'type:data-access'],
            },
            // Apps may depend on anything within their scope.
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: ['type:feature', 'type:ui', 'type:util', 'type:domain', 'type:data-access'],
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    rules: {},
  },
];
