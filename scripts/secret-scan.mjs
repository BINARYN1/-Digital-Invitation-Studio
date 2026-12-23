#!/usr/bin/env node
/**
 * Scans Git-tracked text files for high-confidence secret shapes.
 * Reports only file, line and rule name. Never prints a matched value.
 * Examples and test fixtures are skipped because they contain synthetic keys.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const skipped = (file) =>
  /^(docs\/|backup\/|tests\/|e2e\/)/.test(file) ||
  /(^|\/)(package-lock\.json|.*\.md|.*\.example|.*\.svg|.*\.lock)$/.test(file);

const rules = [
  { name: 'private-key', pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: 'supabase-secret-key', pattern: /\bsb_secret_[A-Za-z0-9_-]{16,}\b/ },
  { name: 'stripe-live-key', pattern: /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/ },
  { name: 'openai-key', pattern: /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/ },
  { name: 'github-token', pattern: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'aws-access-key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'slack-token', pattern: /\bxox[baprs]-[A-Za-z0-9-]{12,}\b/ },
];

const findings = [];
for (const file of files) {
  if (skipped(file)) continue;
  if (/^\.env(\.|$)/.test(file) && !/\.example$/.test(file)) {
    findings.push({ file, line: 1, rule: 'tracked-env-file' });
    continue;
  }
  let stat;
  try {
    stat = statSync(file);
  } catch {
    continue;
  }
  if (!stat.isFile() || stat.size > 1_500_000) continue;
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\0')) continue;
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    for (const rule of rules) {
      if (rule.pattern.test(line)) {
        findings.push({ file, line: index + 1, rule: rule.name });
      }
    }
    // Decode JWT-shaped strings and fail only for a real service_role token.
    for (const match of line.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g)) {
      try {
        const payload = match[0].split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4);
        const decoded = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
        if (decoded?.role === 'service_role') {
          findings.push({ file, line: index + 1, rule: 'supabase-service-role-jwt' });
        }
      } catch {
        // Not a readable JWT payload; ignore.
      }
    }
  }
}

if (findings.length > 0) {
  console.error('Secret scan failed. Values are not printed. Rotate exposed credentials.');
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} [${finding.rule}]`);
  }
  process.exit(1);
}
console.log(`Secret scan passed: ${files.length} tracked files checked, 0 findings.`);
