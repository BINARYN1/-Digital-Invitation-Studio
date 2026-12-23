import type { Template } from '../types';
import { validateTemplateConfig, templateToConfig, TemplateValidationResult } from './config';
import { TEMPLATES } from './catalog';
import type { LayoutId } from '../types';

/**
 * Template Validation Engine.
 *
 * Centralized validation for all templates including:
 * - Duplicate ID detection.
 * - Missing required fields.
 * - Invalid configuration values.
 * - Category consistency.
 * - Layout compatibility.
 * - Media availability.
 */

const templateMap = new Map<string, Template>();
for (const t of TEMPLATES) {
  templateMap.set(t.id, t);
}

/**
 * Validate all registered templates.
 */
export function validateAllTemplates(): {
  results: Map<string, TemplateValidationResult>;
  summary: {
    total: number;
    valid: number;
    invalid: number;
    duplicateIds: boolean;
    totalErrors: number;
    totalWarnings: number;
  };
} {
  const results = new Map<string, TemplateValidationResult>();

  // Validate each template using its config
  for (const template of TEMPLATES) {
    const config = templateToConfig(template);
    const validation = validateTemplateConfig(config);
    results.set(template.id, validation);
  }

  // Check for duplicate IDs across all templates
  const idCounts = new Map<string, number>();
  for (const template of TEMPLATES) {
    const count = idCounts.get(template.id) ?? 0;
    idCounts.set(template.id, count + 1);
  }
  const duplicateIds = Array.from(idCounts.values()).some((count) => count > 1);

  // Count validation results, errors and warnings.
  let validCount = 0;
  let totalErrors = 0;
  let totalWarnings = 0;
  for (const validation of results.values()) {
    if (validation.valid) validCount += 1;
    totalErrors += validation.errors.length;
    totalWarnings += validation.warnings.length;
  }

  return {
    results,
    summary: {
      total: TEMPLATES.length,
      valid: validCount,
      invalid: results.size - validCount,
      duplicateIds,
      totalErrors,
      totalWarnings,
    },
  };
}

/**
 * Validate a single template.
 */
export function validateTemplate(templateId: string): TemplateValidationResult | undefined {
  const template = TEMPLATES.find((t) => t.id === templateId);
  if (!template) return undefined;

  const config = templateToConfig(template);
  return validateTemplateConfig(config);
}

/**
 * Check if template ID is unique across all templates.
 */
export function isTemplateIdUnique(templateId: string): boolean {
  // Check if the template ID appears exactly once in the TEMPLATES array
  const matchingTemplates = TEMPLATES.filter((t) => t.id === templateId);
  return matchingTemplates.length === 1;
}

/**
 * Check if template has all required fields.
 */
export function hasRequiredFields(templateId: string): {
  hasAll: boolean;
  missing: string[];
} {
  const template = TEMPLATES.find((t) => t.id === templateId);
  if (!template) return { hasAll: false, missing: ['template not found'] };

  const missing: string[] = [];

  if (!template.id) missing.push('id');
  if (!template.name) missing.push('name');
  if (!template.category) missing.push('category');
  if (!template.layout) missing.push('layout');
  if (!template.palette) missing.push('palette');
  if (!template.font) missing.push('font');
  if (!template.photo) missing.push('photo');
  if (!template.createdAt) missing.push('createdAt');

  return {
    hasAll: missing.length === 0,
    missing,
  };
}

/**
 * Check layout compatibility with photo placement.
 */
export function isLayoutPhotoCompatible(layout: LayoutId): boolean {
  const photoLayouts = ['editorial-split', 'photo-overlay', 'floral-arch', 'grid-poster', 'mosaic-collage', 'ribbon'];
  return photoLayouts.includes(layout);
}

/**
 * Get validation summary for all templates.
 */
export function getValidationSummary(): {
  total: number;
  valid: number;
  invalid: number;
  duplicateIds: boolean;
  totalErrors: number;
  totalWarnings: number;
  byCategory: Map<string, { valid: number; invalid: number; errors: number; warnings: number }>;
} {
  const allResults = validateAllTemplates();
  const summary = allResults.summary;

  // Group by category
  const byCategory = new Map<string, {
    valid: number;
    invalid: number;
    errors: number;
    warnings: number;
  }>();

  for (const template of TEMPLATES) {
    const cat = template.category;
    if (!byCategory.has(cat)) {
      byCategory.set(cat, { valid: 0, invalid: 0, errors: 0, warnings: 0 });
    }
    const catStats = byCategory.get(cat)!;
    const validation = allResults.results.get(template.id)!;

    if (validation.valid) {
      catStats.valid += 1;
    } else {
      catStats.invalid += 1;
    }
    catStats.errors += validation.errors.length;
    catStats.warnings += validation.warnings.length;
  }

  return {
    total: summary.total,
    valid: summary.valid,
    invalid: summary.invalid,
    duplicateIds: summary.duplicateIds,
    totalErrors: summary.totalErrors,
    totalWarnings: summary.totalWarnings,
    byCategory,
  };
}
