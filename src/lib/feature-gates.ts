/**
 * Feature gates and subscription plan architecture.
 *
 * Digital Invitation Studio uses a configurable feature-access system.
 * No payment provider is connected. All access checks are based on the
 * user's current plan tier (stored locally or fetched from Supabase when
 * a provider is integrated).
 *
 * Plans: free, standard, premium, business.
 *
 * To add a new feature gate:
 * 1. Add the feature to the FeatureId type.
 * 2. Add the feature to FEATURE_MATRIX with plan access.
 * 3. Call hasAccess(featureId) in components.
 *
 * To integrate a payment provider:
 * 1. Set environment variables (VITE_STRIPE_PUBLIC_KEY, etc.).
 * 2. Implement the PaymentProvider adapter (see docs/PAYMENTS-SUBSCRIPTIONS.md).
 * 3. Connect subscription status to hasAccess().
 */

export type PlanTier = 'free' | 'standard' | 'premium' | 'business';

export type FeatureId =
  | 'image-templates'
  | 'video-templates'
  | 'premium-templates'
  | 'advanced-customization'
  | 'premium-media'
  | 'advanced-editor'
  | 'unlimited-invitations'
  | 'custom-domain'
  | 'team-collaboration'
  | 'api-access'
  | 'priority-support'
  | 'analytics'
  | 'no-watermark';

export interface FeatureGateConfig {
  feature: FeatureId;
  label: string;
  description: string;
  plans: PlanTier[];
}

/**
 * Feature matrix: which plan tier can access which feature.
 * This is the single source of truth for feature access.
 */
export const FEATURE_MATRIX: Record<FeatureId, FeatureGateConfig> = {
  'image-templates': {
    feature: 'image-templates',
    label: 'Image-based templates',
    description: 'Access to 185 image-based invitation templates.',
    plans: ['free', 'standard', 'premium', 'business'],
  },
  'video-templates': {
    feature: 'video-templates',
    label: 'Video templates',
    description: 'Access to 26 video-based invitation templates.',
    plans: ['premium', 'business'],
  },
  'premium-templates': {
    feature: 'premium-templates',
    label: 'Premium templates',
    description: 'Access to premium and exclusive invitation templates.',
    plans: ['standard', 'premium', 'business'],
  },
  'advanced-customization': {
    feature: 'advanced-customization',
    label: 'Advanced customization',
    description: 'Custom CSS, JavaScript, and advanced layout options.',
    plans: ['premium', 'business'],
  },
  'premium-media': {
    feature: 'premium-media',
    label: 'Premium media',
    description: 'Access to premium music tracks and gallery features.',
    plans: ['standard', 'premium', 'business'],
  },
  'advanced-editor': {
    feature: 'advanced-editor',
    label: 'Advanced editor tools',
    description: 'AI assistant, advanced typography, custom animations.',
    plans: ['premium', 'business'],
  },
  'unlimited-invitations': {
    feature: 'unlimited-invitations',
    label: 'Unlimited invitations',
    description: 'No limit on number of invitations created.',
    plans: ['free', 'standard', 'premium', 'business'],
  },
  'custom-domain': {
    feature: 'custom-domain',
    label: 'Custom domain',
    description: 'Use your own domain for published invitations.',
    plans: ['business'],
  },
  'team-collaboration': {
    feature: 'team-collaboration',
    label: 'Team collaboration',
    description: 'Multiple users editing the same invitation.',
    plans: ['business'],
  },
  'api-access': {
    feature: 'api-access',
    label: 'API access',
    description: 'Programmatic access to invitation data.',
    plans: ['business'],
  },
  'priority-support': {
    feature: 'priority-support',
    label: 'Priority support',
    description: 'Priority email and chat support.',
    plans: ['premium', 'business'],
  },
  'analytics': {
    feature: 'analytics',
    label: 'Invitation analytics',
    description: 'View counts, RSVP stats, engagement metrics.',
    plans: ['premium', 'business'],
  },
  'no-watermark': {
    feature: 'no-watermark',
    label: 'No watermark',
    description: 'Remove studio watermark from published invitations.',
    plans: ['free', 'standard', 'premium', 'business'],
  },
};

/**
 * Default plan for all users (when no subscription exists).
 * Change this to a different tier when payment integration is active.
 */
export const DEFAULT_PLAN: PlanTier = 'free';

/**
 * Current user's plan tier. In the future, this should be fetched from
 * the user's subscription record (Supabase or payment provider).
 *
 * For now, returns the default plan. When a payment provider is connected,
 * replace this with a real subscription lookup.
 */
export function getCurrentPlan(): PlanTier {
  // TODO: When payment provider is connected, fetch from subscription record.
  // For now, all users are on the default (free) plan.
  return DEFAULT_PLAN;
}

/**
 * Check if the current user has access to a feature.
 */
export function hasAccess(feature: FeatureId): boolean {
  const plan = getCurrentPlan();
  const config = FEATURE_MATRIX[feature];
  if (!config) return false;
  return config.plans.includes(plan);
}

/**
 * Get all features accessible by a given plan.
 */
export function getPlanFeatures(plan: PlanTier): FeatureId[] {
  return (Object.keys(FEATURE_MATRIX) as FeatureId[]).filter((feature) =>
    FEATURE_MATRIX[feature].plans.includes(plan),
  );
}

/**
 * Get the minimum plan required for a feature.
 */
export function getMinimumPlan(feature: FeatureId): PlanTier {
  const config = FEATURE_MATRIX[feature];
  if (!config) return 'business';
  return config.plans[0] ?? 'business';
}

/**
 * Upgrade prompt data for a restricted feature.
 */
export function getUpgradePrompt(feature: FeatureId): {
  feature: FeatureId;
  label: string;
  description: string;
  minimumPlan: PlanTier;
  requiredPlan: PlanTier;
} {
  const config = FEATURE_MATRIX[feature];
  const minimumPlan = getMinimumPlan(feature);
  return {
    feature,
    label: config?.label ?? feature,
    description: config?.description ?? '',
    minimumPlan,
    requiredPlan: minimumPlan,
  };
}

/**
 * Plan tier display names.
 */
export const PLAN_LABELS: Record<PlanTier, string> = {
  free: 'Free',
  standard: 'Standard',
  premium: 'Premium',
  business: 'Business',
};
