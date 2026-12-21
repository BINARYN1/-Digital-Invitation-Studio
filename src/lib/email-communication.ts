/**
 * Email Invitation & Communication Templates for Digital Invitation Studio.
 *
 * Provides:
 * - Email templates for invitation sharing, RSVP confirmation, publication, account notifications.
 * - Responsive email layouts for common email clients.
* - Natural Uzbek, English, Russian wording.
 * - Sending architecture inspection (no provider configured = no sending).
 * - Security: protect credentials, validate recipients.
 * - Delivery: handle provider errors and status.
 * - Testing: preview templates, sandbox mode.
 *
 * IMPORTANT: No email provider is configured. Do not pretend emails are sent.
 */

// ---------- Types ----------

export type EmailLanguage = 'uz' | 'ru' | 'en';

export type EmailTemplateType =
  | 'invitation-share'
  | 'rsvp-confirmation'
  | 'invitation-published'
  | 'account-welcome'
  | 'account-notification'
  | 'password-reset'
  | 'rsvp-reminder';

export interface EmailRecipient {
  email: string;
  name?: string;
}

export interface EmailTemplate {
  type: EmailTemplateType;
  language: EmailLanguage;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider?: string;
}

export interface EmailProviderConfig {
  provider: 'none' | 'resend' | 'sendgrid' | 'mailgun' | 'smtp';
  apiKey?: string;
  fromEmail?: string;
  fromName?: string;
  sandbox?: boolean;
}

// ---------- Email Validation ----------

export function validateEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

export function validateRecipient(recipient: EmailRecipient): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!recipient.email) {
    errors.push('Email manzili talab qilinayapti');
  } else if (!validateEmail(recipient.email)) {
    errors.push('Email manzili noto\'g\'ri');
  }

  if (recipient.name && recipient.name.trim().length < 2) {
    errors.push('Ism kamida 2 belgidan iborat bo\'lishi kerak');
  }

  return { valid: errors.length === 0, errors };
}

// ---------- Provider Configuration ----------

export function getProviderConfig(): EmailProviderConfig {
  // Check environment variables
  const provider = (import.meta.env.VITE_EMAIL_PROVIDER as string) || 'none';
  const apiKey = import.meta.env.VITE_EMAIL_API_KEY as string | undefined;
  const fromEmail = import.meta.env.VITE_EMAIL_FROM as string | undefined;
  const fromName = import.meta.env.VITE_EMAIL_FROM_NAME as string | undefined;
  const sandbox = import.meta.env.VITE_EMAIL_SANDBOX === 'true';

  return {
    provider: provider as EmailProviderConfig['provider'],
    apiKey,
    fromEmail,
    fromName,
    sandbox,
  };
}

export function isEmailConfigured(): boolean {
  const config = getProviderConfig();
  return config.provider !== 'none' && !!config.apiKey && !!config.fromEmail;
}

// ---------- Email Templates ----------

const TEMPLATES: Record<EmailTemplateType, Record<EmailLanguage, { subject: string; html: string; text: string }>> = {
  'invitation-share': {
    uz: {
      subject: 'Sizga taklifnoma yuborildi',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Sizga taklifnoma yuborildi
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Hurmatli mehmon, sizni tantanaga taklif qilamiz.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Taklifnomani ko'rish uchun quyidagi havolaga bosing:
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Taklifnomani ochish
          </a>
          <p style="font-size: 14px; color: #6b6255; margin-top: 24px;">
            Agar havola ishlamasa, quyidagi manzilni brauzeringizga nusxalang:
          </p>
          <p style="font-size: 12px; color: #6b6255; word-break: break-all;">
            {{invitationUrl}}
          </p>
        </div>
      `,
      text: 'Sizga taklifnoma yuborildi. Taklifnomani ko\'rish: {{invitationUrl}}',
    },
    ru: {
      subject: 'Вам отправлено приглашение',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Вам отправлено приглашение
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Уважаемый гость, приглашаем вас на торжество.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Чтобы просмотреть приглашение, нажмите на ссылку ниже:
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Открыть приглашение
          </a>
        </div>
      `,
      text: 'Вам отправлено приглашение. Просмотр: {{invitationUrl}}',
    },
    en: {
      subject: 'You have received an invitation',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            You have received an invitation
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Dear guest, we invite you to our celebration.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            To view the invitation, click the link below:
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Open invitation
          </a>
        </div>
      `,
      text: 'You have received an invitation. View: {{invitationUrl}}',
    },
  },
  'rsvp-confirmation': {
    uz: {
      subject: 'RSVP javobingiz qabul qilindi',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            RSVP javobingiz qabul qilindi
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Hurmatli {{guestName}}, sizning javobingiz qabul qilindi.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Javob: {{answer}}
          </p>
          <p style="font-size: 14px; color: #6b6255; margin-top: 24px;">
            O'zgarish bo'lsa, taklifnomaga qaytib javobingizni yangilashingiz mumkin.
          </p>
        </div>
      `,
      text: 'RSVP javobingiz qabul qilindi. Javob: {{answer}}',
    },
    ru: {
      subject: 'Ваш ответ RSVP принят',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Ваш ответ RSVP принят
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Уважаемый(ая) {{guestName}}, ваш ответ принят.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Ответ: {{answer}}
          </p>
        </div>
      `,
      text: 'Ваш ответ RSVP принят. Ответ: {{answer}}',
    },
    en: {
      subject: 'Your RSVP response has been received',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Your RSVP response has been received
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Dear {{guestName}}, your response has been received.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Response: {{answer}}
          </p>
        </div>
      `,
      text: 'Your RSVP response has been received. Response: {{answer}}',
    },
  },
  'invitation-published': {
    uz: {
      subject: 'Taklifnomangiz nashr qilindi',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Taklifnomangiz nashr qilindi
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Hurmatli {{hostName}}, sizning taklifnomangiz muvaffaqiyatli nashr qilindi.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Havola: {{invitationUrl}}
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Taklifnomani ko'rish
          </a>
        </div>
      `,
      text: 'Taklifnomangiz nashr qilindi. Havola: {{invitationUrl}}',
    },
    ru: {
      subject: 'Ваше приглашение опубликовано',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Ваше приглашение опубликовано
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Уважаемый(ая) {{hostName}}, ваше приглашение успешно опубликовано.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Ссылка: {{invitationUrl}}
          </p>
        </div>
      `,
      text: 'Ваше приглашение опубликовано. Ссылка: {{invitationUrl}}',
    },
    en: {
      subject: 'Your invitation has been published',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Your invitation has been published
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Dear {{hostName}}, your invitation has been successfully published.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Link: {{invitationUrl}}
          </p>
        </div>
      `,
      text: 'Your invitation has been published. Link: {{invitationUrl}}',
    },
  },
  'account-welcome': {
    uz: {
      subject: 'Taklifnoma Studio ga xush kelibsiz',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Xush kelibsiz!
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Hurmatli {{userName}}, Taklifnoma Studio ga xush kelibsiz.
          </p>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Endi siz nafis raqamli taklifnomalar yaratishingiz mumkin.
          </p>
        </div>
      `,
      text: 'Xush kelibsiz! Taklifnoma Studio ga xush kelibsiz.',
    },
    ru: {
      subject: 'Добро пожаловать в Taklifnoma Studio',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Добро пожаловать!
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Уважаемый(ая) {{userName}}, добро пожаловать в Taklifnoma Studio.
          </p>
        </div>
      `,
      text: 'Добро пожаловать в Taklifnoma Studio.',
    },
    en: {
      subject: 'Welcome to Taklifnoma Studio',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Welcome!
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Dear {{userName}}, welcome to Taklifnoma Studio.
          </p>
        </div>
      `,
      text: 'Welcome to Taklifnoma Studio.',
    },
  },
  'account-notification': {
    uz: {
      subject: '{{notificationTitle}}',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            {{notificationTitle}}
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            {{notificationBody}}
          </p>
        </div>
      `,
      text: '{{notificationTitle}}: {{notificationBody}}',
    },
    ru: {
      subject: '{{notificationTitle}}',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            {{notificationTitle}}
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            {{notificationBody}}
          </p>
        </div>
      `,
      text: '{{notificationTitle}}: {{notificationBody}}',
    },
    en: {
      subject: '{{notificationTitle}}',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            {{notificationTitle}}
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            {{notificationBody}}
          </p>
        </div>
      `,
      text: '{{notificationTitle}}: {{notificationBody}}',
    },
  },
  'password-reset': {
    uz: {
      subject: 'Parolni tiklash',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Parolni tiklash
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Parolni tiklash uchun quyidagi havolaga bosing:
          </p>
          <a href="{{resetUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Parolni tiklash
          </a>
          <p style="font-size: 14px; color: #6b6255; margin-top: 24px;">
            Agar siz bu so'rovni yubormagan bo'lsangiz, bu xabarni e'tiborsiz qoldiring.
          </p>
        </div>
      `,
      text: 'Parolni tiklash: {{resetUrl}}',
    },
    ru: {
      subject: 'Сброс пароля',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Сброс пароля
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Для сброса пароля нажмите на ссылку ниже:
          </p>
          <a href="{{resetUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Сбросить пароль
          </a>
        </div>
      `,
      text: 'Сброс пароля: {{resetUrl}}',
    },
    en: {
      subject: 'Password reset',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Password reset
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            To reset your password, click the link below:
          </p>
          <a href="{{resetUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Reset password
          </a>
        </div>
      `,
      text: 'Password reset: {{resetUrl}}',
    },
  },
  'rsvp-reminder': {
    uz: {
      subject: 'RSVP javobingizni yuboring',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            RSVP javobingizni yuboring
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Hurmatli mehmon, iltimos taklifnomaga javob bering.
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Javob berish
          </a>
        </div>
      `,
      text: 'RSVP javobingizni yuboring. Javob berish: {{invitationUrl}}',
    },
    ru: {
      subject: 'Отправьте ваш ответ RSVP',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Отправьте ваш ответ RSVP
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Уважаемый гость, пожалуйста, ответьте на приглашение.
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Ответить
          </a>
        </div>
      `,
      text: 'Отправьте ваш ответ RSVP. Ответить: {{invitationUrl}}',
    },
    en: {
      subject: 'Please send your RSVP response',
      html: `
        <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; color: #191510; margin-bottom: 16px;">
            Please send your RSVP response
          </h1>
          <p style="font-size: 16px; color: #4d4438; line-height: 1.6;">
            Dear guest, please respond to the invitation.
          </p>
          <a href="{{invitationUrl}}" style="display: inline-block; padding: 12px 24px; background: #8a6438; color: #fffdf8; text-decoration: none; margin: 16px 0;">
            Respond
          </a>
        </div>
      `,
      text: 'Please send your RSVP response. Respond: {{invitationUrl}}',
    },
  },
};

// ---------- Template Rendering ----------

export function renderEmailTemplate(
  type: EmailTemplateType,
  language: EmailLanguage,
  variables: Record<string, string>,
): EmailTemplate {
  const template = TEMPLATES[type]?.[language];
  if (!template) {
    throw new Error(`Template not found: ${type}/${language}`);
  }

  let subject = template.subject;
  let html = template.html;
  let text = template.text;

  for (const [key, value] of Object.entries(variables)) {
    const placeholder = `{{${key}}}`;
    subject = subject.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
    html = html.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
    text = text.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
  }

  return { type, language, subject, html, text };
}

// ---------- Email Sending ----------

export async function sendEmail(
  recipient: EmailRecipient,
  template: EmailTemplate,
  config?: EmailProviderConfig,
): Promise<EmailSendResult> {
  const providerConfig = config || getProviderConfig();

  // Validate recipient
  const validation = validateRecipient(recipient);
  if (!validation.valid) {
    return {
      success: false,
      error: validation.errors.join(', '),
    };
  }

  // Check if provider is configured
  if (providerConfig.provider === 'none' || !providerConfig.apiKey) {
    return {
      success: false,
      error: 'Email provayderi sozlanmagan. Email yuborilmadi.',
      provider: 'none',
    };
  }

  // Sandbox mode
  if (providerConfig.sandbox) {
    console.log('[Email Sandbox]', {
      to: recipient.email,
      subject: template.subject,
      provider: providerConfig.provider,
    });
    return {
      success: true,
      messageId: `sandbox-${Date.now()}`,
      provider: providerConfig.provider,
    };
  }

  // Provider not implemented — return not configured
  return {
    success: false,
    error: `Email provayderi (${providerConfig.provider}) hali amalga oshirilmagan.`,
    provider: providerConfig.provider,
  };
}

// ---------- Email Preview ----------

export function previewEmail(
  type: EmailTemplateType,
  language: EmailLanguage,
  variables: Record<string, string>,
): { subject: string; html: string; text: string } {
  const template = renderEmailTemplate(type, language, variables);
  return {
    subject: template.subject,
    html: template.html,
    text: template.text,
  };
}

// ---------- Security ----------

export function sanitizeEmailContent(content: string): string {
  // Remove potentially dangerous content
  return content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '');
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const maskedLocal = local.length > 2
    ? local[0] + '*'.repeat(local.length - 2) + local[local.length - 1]
    : local;
  return `${maskedLocal}@${domain}`;
}

// ---------- Delivery Status ----------

export type DeliveryStatus = 'pending' | 'sent' | 'delivered' | 'failed' | 'bounced';

export interface DeliveryRecord {
  id: string;
  recipient: string;
  templateType: EmailTemplateType;
  language: EmailLanguage;
  status: DeliveryStatus;
  sentAt?: string;
  deliveredAt?: string;
  error?: string;
  provider?: string;
}

export function createDeliveryRecord(
  recipient: string,
  templateType: EmailTemplateType,
  language: EmailLanguage,
): DeliveryRecord {
  return {
    id: `delivery-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    recipient,
    templateType,
    language,
    status: 'pending',
  };
}
