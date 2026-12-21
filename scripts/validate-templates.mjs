import { TEMPLATES } from '../src/lib/templates/catalog.ts';
import { validateTemplateConfig, templateToConfig } from '../src/lib/templates/config.ts';

const errors = [];
const warnings = [];

// Check for duplicate IDs
const idSet = new Set();
const duplicateIds = [];
for (const template of TEMPLATES) {
  if (idSet.has(template.id)) {
    duplicateIds.push(template.id);
  }
  idSet.add(template.id);
}

if (duplicateIds.length > 0) {
  errors.push(`Duplicate template IDs found: ${duplicateIds.join(', ')}`);
}

// Validate each template
for (const template of TEMPLATES) {
  const config = templateToConfig(template);
  const result = validateTemplateConfig(config);

  if (!result.valid) {
    errors.push(`Template "${template.id}" has validation errors:`);
    for (const err of result.errors) {
      errors.push(`  - ${err}`);
    }
  }

  if (result.warnings.length > 0) {
    warnings.push(`Template "${template.id}" has warnings:`);
    for (const warn of result.warnings) {
      warnings.push(`  - ${warn}`);
    }
  }
}

// Print summary
console.log(`\n=== Template Validation Report ===`);
console.log(`Total templates: ${TEMPLATES.length}`);
console.log(`Unique IDs: ${idSet.size}`);
console.log(`Duplicate IDs: ${duplicateIds.length}`);
console.log(`Errors: ${errors.length}`);
console.log(`Warnings: ${warnings.length}`);

if (errors.length > 0) {
  console.log('\n--- ERRORS ---');
  for (const err of errors) {
    console.log(err);
  }
}

if (warnings.length > 0) {
  console.log('\n--- WARNINGS (first 20) ---');
  for (const warn of warnings.slice(0, 20)) {
    console.log(warn);
  }
  if (warnings.length > 20) {
    console.log(`... and ${warnings.length - 20} more warnings`);
  }
}

if (errors.length === 0 && duplicateIds.length === 0) {
  console.log('\nPASS — all templates valid, no duplicate IDs.');
} else {
  console.log('\nFAIL — template validation failed.');
  process.exit(1);
}
