#!/usr/bin/env node
// Writes a per-app version string into apps/<app>/public/version.txt.
//
// The string combines the semver from apps/<app>/package.json with an ISO
// build timestamp: e.g. `0.0.1+2026-05-08T12:34:56.789Z`. The timestamp
// guarantees the polled string changes on every build, so the
// VersionCheckService overlay fires for any redeploy — even hotfixes that
// don't bump semver.
//
// Invoked per app via the `generate-version` NX target (see each app's
// project.json). Path-filtered deploy workflows mean only the touched app
// rewrites its own version.txt.
//
// Usage:
//   node tools/write-version.mjs <app-name>

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const appName = process.argv[2];
if (!appName) {
  console.error('Usage: node tools/write-version.mjs <app-name>');
  process.exit(1);
}

const pkgPath = join(root, 'apps', appName, 'package.json');
let pkg;
try {
  pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
} catch (err) {
  console.error(`Could not read ${pkgPath}:`, err.message);
  process.exit(1);
}

const semver = pkg.version ?? '0.0.0';
const stamp = new Date().toISOString();
const version = `${semver}+${stamp}`;

const outDir = join(root, 'apps', appName, 'public');
const out = join(outDir, 'version.txt');
await mkdir(outDir, { recursive: true });
await writeFile(out, version, 'utf8');

console.log(`✓ ${appName} version → ${version}`);
