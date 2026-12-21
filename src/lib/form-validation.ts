/**
 * Advanced Form & Validation Engine for Digital Invitation Studio.
 *
 * Reusable validation rules for all forms in the application.
 * Supports: registration, login, invitation editor, RSVP, profile, admin.
 *
 * Validation rules:
 * - Required fields
 * - Names (Uzbek, Latin, Cyrillic)
 * - Dates (YYYY-MM-DD)
 * - Times (HH:mm)
 * - URLs
 * - Email addresses
 * - Text length (min/max)
 * - File uploads (type, size)
 */

export interface ValidationRule {
  type: 'required' | 'email' | 'url' | 'date' | 'time' | 'name' | 'minLength' | 'maxLength' | 'fileType' | 'fileSize' | 'pattern' | 'custom';
  message?: string;
  value?: string | number | RegExp | string[];
  validator?: (value: unknown) => boolean;
}

export interface FieldValidation {
  field: string;
  rules: ValidationRule[];
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
  firstError?: string;
}

export interface FormField {
  name: string;
  value: unknown;
  touched?: boolean;
  dirty?: boolean;
}

/**
 * Validate a single value against rules.
 */
export function validateValue(value: unknown, rules: ValidationRule[]): string[] {
  const errors: string[] = [];

  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
          errors.push(rule.message || 'Bu maydon talab qilinayapti');
        }
        break;

      case 'email':
        if (typeof value === 'string' && value.trim() !== '') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value.trim())) {
            errors.push(rule.message || 'Email manzili noto\'g\'ri');
          }
        }
        break;

      case 'url':
        if (typeof value === 'string' && value.trim() !== '') {
          try {
            new URL(value.trim());
          } catch {
            errors.push(rule.message || 'URL manzili noto\'g\'ri');
          }
        }
        break;

      case 'date':
        if (typeof value === 'string' && value.trim() !== '') {
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (!dateRegex.test(value.trim())) {
            errors.push(rule.message || 'Sana formati noto\'g\'ri (YYYY-MM-DD)');
          } else {
            const date = new Date(value.trim());
            if (isNaN(date.getTime())) {
              errors.push(rule.message || 'Sana noto\'g\'ri');
            }
          }
        }
        break;

      case 'time':
        if (typeof value === 'string' && value.trim() !== '') {
          const timeRegex = /^\d{1,2}:\d{2}$/;
          if (!timeRegex.test(value.trim())) {
            errors.push(rule.message || 'Vaqt formati noto\'g\'ri (HH:mm)');
          }
        }
        break;

      case 'name':
        if (typeof value === 'string' && value.trim() !== '') {
          // Uzbek, Latin, Cyrillic names
          const nameRegex = /^[a-zA-Z\u0400-\u04FF\u02BB\u2018\u2019\s'-]+$/;
          if (!nameRegex.test(value.trim())) {
            errors.push(rule.message || 'Ism faqat harflardan iborat bo\'lishi kerak');
          }
          if (value.trim().length < 2) {
            errors.push(rule.message || 'Ism kamida 2 belgidan iborat bo\'lishi kerak');
          }
        }
        break;

      case 'minLength':
        if (typeof value === 'string' && rule.value !== undefined) {
          if (value.length < (rule.value as number)) {
            errors.push(rule.message || `Kamida ${rule.value} belgi bo'lishi kerak`);
          }
        }
        break;

      case 'maxLength':
        if (typeof value === 'string' && rule.value !== undefined) {
          if (value.length > (rule.value as number)) {
            errors.push(rule.message || `Ko'pi bilan ${rule.value} belgi bo'lishi kerak`);
          }
        }
        break;

      case 'fileType':
        if (value instanceof File && rule.value) {
          const allowedTypes = rule.value as string[];
          if (!allowedTypes.includes(value.type)) {
            errors.push(rule.message || `Fayl turi noto'g'ri. Ruxsat etilgan: ${allowedTypes.join(', ')}`);
          }
        }
        break;

      case 'fileSize':
        if (value instanceof File && rule.value) {
          const maxSize = rule.value as number;
          if (value.size > maxSize) {
            errors.push(rule.message || `Fayl hajmi ${Math.round(maxSize / 1024 / 1024)}MB dan oshmasligi kerak`);
          }
        }
        break;

      case 'pattern':
        if (typeof value === 'string' && rule.value instanceof RegExp) {
          if (!rule.value.test(value)) {
            errors.push(rule.message || 'Format noto\'g\'ri');
          }
        }
        break;

      case 'custom':
        if (rule.validator && !rule.validator(value)) {
          errors.push(rule.message || 'Qiymat noto\'g\'ri');
        }
        break;
    }
  }

  return errors;
}

/**
 * Validate a form with multiple fields.
 */
export function validateForm(fields: FieldValidation[], values: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string[]> = {};
  let firstError: string | undefined;

  for (const field of fields) {
    const value = values[field.field];
    const fieldErrors = validateValue(value, field.rules);
    if (fieldErrors.length > 0) {
      errors[field.field] = fieldErrors;
      if (!firstError) {
        firstError = fieldErrors[0];
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    firstError,
  };
}

/**
 * Get error summary for display.
 */
export function getErrorSummary(result: ValidationResult): string {
  if (result.valid) return '';

  const errorCount = Object.values(result.errors).reduce((sum, e) => sum + e.length, 0);
  const fieldCount = Object.keys(result.errors).length;

  if (fieldCount === 1) {
    return `${errorCount} ta xato: ${Object.keys(result.errors)[0]}`;
  }

  return `${errorCount} ta xato ${fieldCount} ta maydonda`;
}

/**
 * Common validation rule sets for reuse.
 */
export const COMMON_RULES = {
  required: { type: 'required' as const },
  email: { type: 'email' as const },
  url: { type: 'url' as const },
  date: { type: 'date' as const },
  time: { type: 'time' as const },
  name: { type: 'name' as const },
  minLength: (min: number) => ({ type: 'minLength' as const, value: min }),
  maxLength: (max: number) => ({ type: 'maxLength' as const, value: max }),
  fileType: (types: string[]) => ({ type: 'fileType' as const, value: types }),
  fileSize: (maxBytes: number) => ({ type: 'fileSize' as const, value: maxBytes }),
  pattern: (regex: RegExp, message?: string) => ({ type: 'pattern' as const, value: regex, message }),
};

/**
 * Form field definitions for common forms.
 */
export const FORM_DEFINITIONS = {
  login: [
    { field: 'email', rules: [COMMON_RULES.required, COMMON_RULES.email] },
    { field: 'password', rules: [COMMON_RULES.required, COMMON_RULES.minLength(6)] },
  ],
  registration: [
    { field: 'email', rules: [COMMON_RULES.required, COMMON_RULES.email] },
    { field: 'password', rules: [COMMON_RULES.required, COMMON_RULES.minLength(6)] },
    { field: 'confirmPassword', rules: [COMMON_RULES.required] },
    { field: 'fullName', rules: [COMMON_RULES.required, COMMON_RULES.name] },
  ],
  rsvp: [
    { field: 'name', rules: [COMMON_RULES.required, COMMON_RULES.name] },
    { field: 'phone', rules: [COMMON_RULES.required] },
    { field: 'answer', rules: [COMMON_RULES.required] },
  ],
  profile: [
    { field: 'fullName', rules: [COMMON_RULES.required, COMMON_RULES.name, COMMON_RULES.maxLength(120)] },
    { field: 'phone', rules: [COMMON_RULES.maxLength(40)] },
    { field: 'email', rules: [COMMON_RULES.required, COMMON_RULES.email] },
  ],
  invitation: [
    { field: 'eventTitle', rules: [COMMON_RULES.required, COMMON_RULES.maxLength(100)] },
    { field: 'firstName', rules: [COMMON_RULES.required, COMMON_RULES.name, COMMON_RULES.maxLength(50)] },
    { field: 'dateISO', rules: [COMMON_RULES.required, COMMON_RULES.date] },
    { field: 'timeText', rules: [COMMON_RULES.required, COMMON_RULES.time] },
    { field: 'venue', rules: [COMMON_RULES.required, COMMON_RULES.minLength(2), COMMON_RULES.maxLength(100)] },
    { field: 'address', rules: [COMMON_RULES.required, COMMON_RULES.maxLength(200)] },
  ],
  fileUpload: [
    { field: 'file', rules: [COMMON_RULES.required, COMMON_RULES.fileType(['image/jpeg', 'image/png', 'image/webp']), COMMON_RULES.fileSize(5 * 1024 * 1024)] },
  ],
};

/**
 * Check if a form is valid.
 */
export function isFormValid(fields: FieldValidation[], values: Record<string, unknown>): boolean {
  const result = validateForm(fields, values);
  return result.valid;
}

/**
 * Get first error for a field.
 */
export function getFieldError(errors: Record<string, string[]>, field: string): string | undefined {
  return errors[field]?.[0];
}

/**
 * Preserve user-entered information when validation fails.
 * Returns the original values unchanged.
 */
export function preserveValues<T extends Record<string, unknown>>(values: T): T {
  return { ...values };
}
