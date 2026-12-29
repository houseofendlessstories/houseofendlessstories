import { findConfigPlaceholders } from '../src/config/site';

const allowPlaceholders = process.env.ALLOW_PLACEHOLDERS === '1';
const issues = findConfigPlaceholders();

if (issues.length === 0) {
  console.log('Contact & site config check passed: no placeholders remain.');
  process.exit(0);
}

console.log(
  allowPlaceholders
    ? '\n[WARN] Preview mode (ALLOW_PLACEHOLDERS=1) — unresolved placeholders allowed temporarily:'
    : '\n[ERROR] Production build blocked — unresolved contact/site placeholders found in src/config/site.ts:',
);

for (const issue of issues) {
  console.log(`  - ${issue.field}: ${issue.value}`);
}

console.log('\nUpdate src/config/site.ts and resolve the corresponding items in CONTENT_TODO.md before deploying.\n');

if (!allowPlaceholders) {
  process.exit(1);
}
