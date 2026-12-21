/**
 * Smart Content Validation for Digital Invitation Studio.
 *
 * Detects content issues and provides suggestions without
 * automatically changing user content.
 */

export interface ValidationIssue {
  field: string;
  type: 'empty' | 'too-long' | 'too-short' | 'invalid-date' | 'missing-location' | 'overflow' | 'unsupported-chars';
  message: string;
  suggestion?: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface ContentForValidation {
  eventTitle?: string;
  firstName?: string;
  secondName?: string;
  firstParents?: string;
  secondParents?: string;
  dateISO?: string;
  timeText?: string;
  venue?: string;
  address?: string;
  additionalMessage?: string;
  rsvpText?: string;
  closing?: string;
  message?: string;
}

/**
 * Validate invitation content.
 * Returns issues without modifying content.
 */
export function validateContent(content: ContentForValidation): ValidationResult {
  const issues: ValidationIssue[] = [];

  // Required fields
  if (!content.eventTitle?.trim()) {
    issues.push({
      field: 'eventTitle',
      type: 'empty',
      message: 'Asosiy sarlavha talab qilinayapti',
      suggestion: 'Marosim nomini kiriting (masalan: Nikoh toyi)',
    });
  }

  if (!content.firstName?.trim()) {
    issues.push({
      field: 'firstName',
      type: 'empty',
      message: 'Ism talab qilinayapti',
      suggestion: 'Asosiy ismni kiriting',
    });
  }

  if (!content.dateISO?.trim()) {
    issues.push({
      field: 'dateISO',
      type: 'empty',
      message: 'Sana talab qilinayapti',
      suggestion: 'Marosim sanasini tanlang',
    });
  }

  if (!content.timeText?.trim()) {
    issues.push({
      field: 'timeText',
      type: 'empty',
      message: 'Vaqt talab qilinayapti',
      suggestion: 'Marosim vaqtini kiriting (HH:mm formatida)',
    });
  }

  if (!content.venue?.trim()) {
    issues.push({
      field: 'venue',
      type: 'missing-location',
      message: 'Joy talab qilinayapti',
      suggestion: 'Marosim o‘tkaziladigan joy nomini kiriting',
    });
  }

  if (!content.address?.trim()) {
    issues.push({
      field: 'address',
      type: 'missing-location',
      message: 'Manzil talab qilinayapti',
      suggestion: 'Joy manzilini kiriting',
    });
  }

  // Length checks
  if (content.eventTitle && content.eventTitle.length > 100) {
    issues.push({
      field: 'eventTitle',
      type: 'too-long',
      message: 'Sarlavha juda uzun',
      suggestion: 'Sarlavhani 100 belgidan qisqa qiling',
    });
  }

  if (content.additionalMessage && content.additionalMessage.length > 300) {
    issues.push({
      field: 'additionalMessage',
      type: 'too-long',
      message: 'Qo‘shimcha xabar juda uzun',
      suggestion: 'Xabarni 300 belgidan qisqa qiling',
    });
  }

  // Date validation
  if (content.dateISO) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(content.dateISO)) {
      issues.push({
        field: 'dateISO',
        type: 'invalid-date',
        message: 'Sana formati noto‘g‘ri',
        suggestion: 'YYYY-MM-DD formatida kiriting (masalan: 2026-01-15)',
      });
    } else {
      const date = new Date(content.dateISO);
      if (isNaN(date.getTime())) {
        issues.push({
          field: 'dateISO',
          type: 'invalid-date',
          message: 'Sana noto‘g‘ri',
          suggestion: 'To‘g‘ri sanani kiriting',
        });
      } else {
        const now = new Date();
        if (date < now) {
          issues.push({
            field: 'dateISO',
            type: 'invalid-date',
            message: 'Sana o‘tgan kunda',
            suggestion: 'Kelajakdagi sanani tanlang',
          });
        }
      }
    }
  }

  // Time validation
  if (content.timeText) {
    const timeRegex = /^\d{2}:\d{2}$/;
    if (!timeRegex.test(content.timeText)) {
      issues.push({
        field: 'timeText',
        type: 'invalid-date',
        message: 'Vaqt formati noto‘g‘ri',
        suggestion: 'HH:mm formatida kiriting (masalan: 18:00)',
      });
    }
  }

  // Text overflow detection (heuristic)
  if (content.eventTitle && content.eventTitle.length > 50) {
    issues.push({
      field: 'eventTitle',
      type: 'overflow',
      message: 'Sarlavha juda uzun, mobil ekranda sig‘masligi mumkin',
      suggestion: 'Sarlavhani qisqartiring yoki kichikroq shrift tanlang',
    });
  }

  if (content.message && content.message.length > 500) {
    issues.push({
      field: 'message',
      type: 'overflow',
      message: 'Xabar juda uzun, mobil ekranda sig‘masligi mumkin',
      suggestion: 'Xabarni qisqartiring',
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * Get validation issues for a specific field.
 */
export function validateField(
  field: string,
  value: string | undefined,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  switch (field) {
    case 'eventTitle':
      if (!value?.trim()) {
        issues.push({
          field,
          type: 'empty',
          message: 'Asosiy sarlavha talab qilinayapti',
        });
      } else if (value.length > 100) {
        issues.push({
          field,
          type: 'too-long',
          message: 'Sarlavha juda uzun',
        });
      } else if (value.length > 50) {
        issues.push({
          field,
          type: 'overflow',
          message: 'Mobil ekranda sig‘masligi mumkin',
        });
      }
      break;
    case 'firstName':
      if (!value?.trim()) {
        issues.push({
          field,
          type: 'empty',
          message: 'Ism talab qilinayapti',
        });
      }
      break;
    case 'dateISO':
      if (!value?.trim()) {
        issues.push({
          field,
          type: 'empty',
          message: 'Sana talab qilinayapti',
        });
      } else if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        issues.push({
          field,
          type: 'invalid-date',
          message: 'Sana formati noto‘g‘ri',
        });
      }
      break;
    case 'timeText':
      if (!value?.trim()) {
        issues.push({
          field,
          type: 'empty',
          message: 'Vaqt talab qilinayapti',
        });
      } else if (!/^\d{2}:\d{2}$/.test(value)) {
        issues.push({
          field,
          type: 'invalid-date',
          message: 'Vaqt formati noto‘g‘ri',
        });
      }
      break;
    case 'venue':
      if (!value?.trim()) {
        issues.push({
          field,
          type: 'missing-location',
          message: 'Joy talab qilinayapti',
        });
      }
      break;
    case 'address':
      if (!value?.trim()) {
        issues.push({
          field,
          type: 'missing-location',
          message: 'Manzil talab qilinayapti',
        });
      }
      break;
  }

  return issues;
}

/**
 * Get a summary of validation issues.
 */
export function getValidationSummary(result: ValidationResult): string {
  if (result.valid) return 'Barcha maydonlar to‘g‘ri to‘ldirilgan';

  const count = result.issues.length;
  const fields = [...new Set(result.issues.map((i) => i.field))];

  if (fields.length === 1) {
    return `${count} ta muammo: ${fields[0]}`;
  }

  return `${count} ta muammo ${fields.length} ta maydonda`;
}
