---
name: payments-subscriptions
description: Payment and subscription architecture for Digital Invitation Studio.
---

# Payments, Subscriptions & Premium Access

## Purpose

Use this skill to design and verify the payment and subscription architecture for Digital Invitation Studio. Supports Free, Standard, Premium, and Business plans without connecting to an actual payment provider.

## When to use

- Designing premium feature access architecture.
- Adding subscription-based feature gating.
- Before integrating a payment provider (Stripe, Paddle, etc.).
- When reviewing feature access controls.

## Plan Tiers

| Tier | Description | Typical Access |
|------|-------------|----------------|
| **Free** | Basic invitation creation, limited templates | 185 image-based templates |
| **Standard** | Standard templates, basic customization | Additional premium templates |
| **Premium** | All templates, advanced customization, priority support | All templates, all features |
| **Business** | Organization accounts, team collaboration, API access | All features + admin tools |

## Feature Access Control

### Configurable Feature Gates

| Feature | Free | Standard | Premium | Business |
|---------|------|----------|---------|----------|
| 185 image-based templates | ✅ | ✅ | ✅ | ✅ |
| 26 video templates | ❌ | ❌ | ✅ | ✅ |
| Advanced customization (CSS, JS) | ❌ | ❌ | ✅ | ✅ |
| Premium media (music, gallery) | ❌ | ✅ | ✅ | ✅ |
| Advanced editor tools | ❌ | ❌ | ✅ | ✅ |
| Unlimited invitations | ✅ | ✅ | ✅ | ✅ |
| Custom domain | ❌ | ❌ | ❌ | ✅ |
| Team collaboration | ❌ | ❌ | ❌ | ✅ |
| API access | ❌ | ❌ | ❌ | ✅ |
| Priority support | ❌ | ❌ | ✅ | ✅ |
| No watermark | ✅ | ✅ | ✅ | ✅ |
| Published invitation analytics | ❌ | ❌ | ✅ | ✅ |

### How Feature Gates Work

1. **Configuration**: Feature access defined in `src/lib/feature-gates.ts` (or similar config).
2. **Check**: Components call `hasAccess(feature)` before showing UI.
3. **Enforcement**: Backend (Supabase RLS) enforces ownership, UI shows restricted features gracefully.
4. **Upgrade prompt**: When user tries restricted feature, show upgrade interface.

### Access Control Implementation

```ts
// Example usage in components
import { hasAccess } from '../lib/feature-gates';

if (!hasAccess('premium-templates')) {
  showUpgradePrompt('premium-templates');
  return;
}
// Show premium templates
```

### Project Rules

- Do not claim payment provider is connected.
- Do not fabricate payment confirmations or subscription status.
- Do not store sensitive card information in frontend code or localStorage.
- Feature gates are configuration-driven, not hardcoded.
- Backend RLS policies still enforce data ownership regardless of plan.
- UI restrictions are gracefully degrading (show upgrade prompt, not broken UI).

## Payment Provider Architecture

### Provider Abstraction Layer

The application uses a provider-agnostic architecture. Actual payment integration is in a separate adapter.

#### Core Abstraction

```typescript
// Payment provider interface (not implemented in this codebase)
export interface PaymentProvider {
  initiatePayment(plan: PlanTier): Promise<PaymentResult>;
  verifyPayment(paymentId: string): Promise<PaymentVerification>;
  handleWebhook(event: WebhookEvent): Promise<void>;
  getSubscriptionStatus(userId: string): Promise<SubscriptionStatus>;
  cancelSubscription(subscriptionId: string): Promise<CancelResult>;
}
```

#### Available Providers (Not Connected)

| Provider | Status | Integration Notes |
|----------|--------|-------------------|
| Stripe | Not connected | Would use `stripe-js` and `stripe` server SDK |
| Paddle | Not connected | Would use paddle-js and API |
| PayPal | Not connected | Would use @paypal/checkout-server-sdk |
| Manual bank transfer | Not connected | Would use custom flow |

#### Integration Points (Where Adapter Would Plug In)

| Integration Point | Current State | Required Adapter |
|-------------------|--------------|------------------|
| Payment initiation | None (no provider) | `provider.initiatePayment(plan)` |
| Payment verification | None | `provider.verifyPayment(paymentId)` |
| Webhook handling | None | `provider.handleWebhook(event)` |
| Subscription status | None (uses Supabase Auth only) | `provider.getSubscriptionStatus(userId)` |
| Cancel subscription | None | `provider.cancelSubscription(subscriptionId)` |

### Required Environment Variables (Not Set)

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_STRIPE_PUBLIC_KEY` | Stripe publishable key | Not set |
| `STRIPE_SECRET_KEY` | Stripe secret key | Not set (server only) |
| `VITE_PADDLE_PUBLIC_KEY` | Paddle public key | Not set |
| `PADDLE_VENDOR_ID` | Paddle vendor ID | Not set |
| `VITE_PAYPAL_CLIENT_ID` | PayPal client ID | Not set |

## Database

### Tables (Preserving Existing Data)

| Table | Purpose | Notes |
|-------|---------|-------|
| `profiles` (existing) | User profile data | Existing, no changes |
| `subscriptions` (new) | Subscription records | Migration only when needed |
| `payments` (new) | Payment records | Migration only when needed |
| `plan_tiers` (new) | Plan tier definitions | Seed data only |

### Subscriptions Table Schema (If Migrated)

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `user_id` | UUID | References auth.users |
| `plan_tier` | TEXT | 'free' | 'standard' | 'premium' | 'business' |
| `stripe_subscription_id` | TEXT | Optional, for Stripe integration |
| `status` | TEXT | 'active' | 'past_due' | 'canceled' | 'paused' |
| `current_period_end` | TIMESTAMP | Optional |
| `created_at` | TIMESTAMP | Default: now |
| `updated_at` | TIMESTAMP | Default: now |

### Plan Tiers Table (Seed Data Only)

| Tier | Features |
|------|----------|
| `free` | 185 image templates, basic features |
| `standard` | Additional templates, basic customization |
| `premium` | All templates, advanced features, video |
| `business` | Organization features, team, API |

### Migration Guidance

- **Do not run migration unless connecting a payment provider.**
- **Preserve existing data**: `profiles` table untouched.
- **Run migration only when**: Payment provider integration is configured.
- **Migration script**: Would create `subscriptions`, `payments`, `plan_tiers` tables.

## User Experience

### Pricing Page

- Shows all 4 tiers: Free, Standard, Premium, Business.
- Compares features side-by-side.
- Highlights differences between tiers.
- Call-to-action for upgrade.

### Plan Comparison

| Feature | Free | Standard | Premium | Business |
|---------|------|----------|---------|----------|
| Templates | 185 image | + Premium | + All video | + All + Organization |
| Customization | Basic | Limited | Advanced | Advanced + Organization |
| Media | Basic | Some | All | All + Team |
| Support | Community | Email | Priority | Priority + Dedicated |

### Upgrade Interface

- Shows current plan.
- Shows what upgrades to.
- Secure checkout flow (via provider adapter).
- Preserves existing data on upgrade.

### Subscription Information

- Current plan displayed in dashboard.
- Renewal date (if applicable).
- Option to change plan.
- Option to cancel.

### Payment History

- Not implemented (no provider connected).
- Would show past payments when provider connected.

### Payment Error States

- **Card declined**: Clear message, retry option.
- **Network error**: Retry, fallback to manual payment.
- **Invalid card**: Format guidance, retry.
- **Payment cancelled**: Acknowledge user choice, retain access to current plan.

## Testing

### Sandbox Testing (When Provider Connected)

| Test Case | Status |
|-----------|--------|
| Successful payment | Not tested (no provider) |
| Declined card | Not tested (no provider) |
| Webhook receipt | Not tested (no provider) |
| Subscription status update | Not tested (no provider) |
| Cancel subscription | Not tested (no provider) |

### Logic Testing (Without Provider)

- [ ] Feature gates evaluate correctly per plan tier.
- [ ] Upgrade prompt shows when restricted feature accessed.
- [ ] Downgrade preserves accessible features.
- [ ] User sees current plan in dashboard.
- [ ] No sensitive data exposed in UI.
- [ ] Environment variables not present in build.

### Important

- Do not use real payments during development testing.
- Do not fabricate payment confirmations or subscription status.
- Do not claim platform-specific payment features work unless connected.
- Test feature gate logic, not payment provider integration.

## Related Skills

- `supabase-backend-security`: Backend security for subscriber data.
- `supabase-data-security`: Data model security with subscriptions.
- `admin-dashboard`: Admin tools for managing subscribers.
- `responsive-quality-assurance`: Pricing page responsive design.
- `production-product-qa`: Payment logic verification gate.
- `production-release-engineering`: Payment provider integration.

## Important Notes

- **Do not claim payment provider is connected.** The architecture is designed for future integration but no provider is active.
- **Do not store sensitive card information** in frontend code, localStorage, or cookies.
- **Do not trust frontend payment status.** All payment verification must come from the provider's server.
- **Feature gates are configuration-driven.** Adding a new plan tier only requires configuration update, not code changes.
- **Backend RLS still applies.** Subscription data is owned by user, accessible only by that user.
- **Environment variables must be set** before connecting any payment provider.

## Release Checklist

- [ ] Feature gates configured and tested (logic only, no provider).
- [ ] Upgrade prompt shows when restricted feature accessed.
- [ ] Downgrade preserves accessible features.
- [ ] User sees current plan in dashboard.
- [ ] No sensitive data exposed in UI.
- [ ] Environment variables documented (not set).
- [ ] Database migration script prepared (not run unless needed).
- [ ] Pricing page designed and placed in routing.
- [ ] Upgrade interface designed and placed in routing.
- [ ] Cancellation flow designed.
- [ ] Error states designed and localized.