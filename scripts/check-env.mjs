#!/usr/bin/env node
/**
 * Validates environment configuration without printing values.
 *
 * Usage:
 *   node scripts/check-env.mjs [--file .env] [--production]
 *
 * Exit code 0 when no errors exist. Warnings (missing optional values) do not
 * fail the check. Errors are: malformed URLs, half-configured Supabase,
 * service-role / secret key in a browser variable, unsafe server key shape.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Parses a simple .env file. Values are never logged. */
export function parseEnvText(text) {
  const result = {};
  for (const rawLine of String(text ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const withoutExport = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eq = withoutExport.indexOf('=');
    if (eq <= 0) continue;
    const key = withoutExport.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    let value = withoutExport.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

/** True when a key must never be used in a public (VITE_*) or server anon slot. */
export function isUnsafeKey(key) {
  const value = String(key ?? '').trim();
  if (!value) return false;
  if (value.startsWith('sb_secret_')) return true;
  const parts = value.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    return payload?.role === 'service_role';
  } catch {
    return false;
  }
}

function isHttpUrl(value, allowLocalHttp) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return true;
    if (!allowLocalHttp) return false;
    return url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
  } catch {
    return false;
  }
}

/**
 * Validates merged environment values. Returns errors, warnings, and a safe
 * list of variable names with set/missing status (no values).
 */
export function validateEnvironment(raw, options = {}) {
  const production = Boolean(options.production);
  const env = raw ?? {};
  const errors = [];
  const warnings = [];
  const keys = [
    'VITE_SITE_URL',
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_AI_ENDPOINT',
    'VITE_RSVP_ENDPOINT',
    'AI_API_KEY',
    'OPENAI_API_KEY',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'SITE_URL',
  ];
  const presence = {};
  const value = (name) => String(env[name] ?? '').trim();

  for (const key of keys) presence[key] = value(key) ? 'set' : 'missing';

  const siteUrl = value('VITE_SITE_URL');
  if (siteUrl && !isHttpUrl(siteUrl, !production)) {
    errors.push('VITE_SITE_URL must be a full https:// URL (http://localhost is allowed in development only).');
  } else if (!siteUrl && production) {
    warnings.push('VITE_SITE_URL is not set; the browser origin will be used for canonical links.');
  }

  const publicUrl = value('VITE_SUPABASE_URL');
  const publicKey = value('VITE_SUPABASE_ANON_KEY');
  if (publicUrl && !isHttpUrl(publicUrl, !production)) {
    errors.push('VITE_SUPABASE_URL must be a full https:// URL (http://localhost is allowed in development only).');
  }
  if (isUnsafeKey(publicKey)) {
    errors.push('VITE_SUPABASE_ANON_KEY is a service-role or secret key. Use the publishable / anon key only.');
  }
  if (Boolean(publicUrl) !== Boolean(publicKey)) {
    errors.push('Supabase public config is half set: provide both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or neither.');
  } else if (!publicUrl && production) {
    warnings.push('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set; the app runs in local-browser mode.');
  }

  for (const name of ['VITE_AI_ENDPOINT', 'VITE_RSVP_ENDPOINT', 'AI_API_URL']) {
    const candidate = value(name);
    if (candidate && !candidate.startsWith('/') && !/^https?:\/\//i.test(candidate)) {
      errors.push(`${name} must be a path starting with / or a full http(s) URL.`);
    }
  }

  const serverUrl = value('SUPABASE_URL');
  const serverKey = value('SUPABASE_ANON_KEY');
  if (serverUrl && !isHttpUrl(serverUrl, !production)) {
    errors.push('SUPABASE_URL must be a full https:// URL (http://localhost is allowed in development only).');
  }
  if (isUnsafeKey(serverKey)) {
    errors.push('SUPABASE_ANON_KEY is a service-role or secret key. Use the publishable / anon key only.');
  }
  if (Boolean(serverUrl) !== Boolean(serverKey)) {
    errors.push('Server Supabase config is half set: provide both SUPABASE_URL and SUPABASE_ANON_KEY, or neither.');
  }

  const serverSite = value('SITE_URL');
  if (serverSite && !isHttpUrl(serverSite, !production)) {
    errors.push('SITE_URL must be a full https:// URL (http://localhost is allowed in development only).');
  }

  if (production && !value('AI_API_KEY') && !value('OPENAI_API_KEY')) {
    warnings.push('AI_API_KEY is not set; the AI assistant stays disabled (manual editing still works).');
  }

  return { errors, warnings, presence };
}

function main() {
  const args = process.argv.slice(2);
  const production = args.includes('--production');
  let file = '.env';
  const fileIndex = args.indexOf('--file');
  if (fileIndex >= 0 && args[fileIndex + 1]) file = args[fileIndex + 1];
  const path = resolve(process.cwd(), file);
  const fileEnv = existsSync(path) ? parseEnvText(readFileSync(path, 'utf8')) : {};
  const merged = { ...fileEnv };
  for (const key of Object.keys(process.env)) {
    if (/^(VITE_|AI_|OPENAI_|SUPABASE_|SITE_URL$)/.test(key)) merged[key] = process.env[key];
  }
  const result = validateEnvironment(merged, { production });
  console.log(`Environment check (${production ? 'production' : 'development'} profile)`);
  console.log(`Source file: ${file} (${existsSync(path) ? 'found' : 'not found'})`);
  for (const [key, status] of Object.entries(result.presence)) {
    console.log(`  ${key}: ${status}`);
  }
  for (const warning of result.warnings) console.log(`  WARN: ${warning}`);
  for (const error of result.errors) console.log(`  ERROR: ${error}`);
  console.log(result.errors.length === 0 ? 'Result: pass' : `Result: fail (${result.errors.length} errors)`);
  process.exit(result.errors.length === 0 ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
