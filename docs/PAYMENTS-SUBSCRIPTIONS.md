# Payments, Subscriptions & Premium Access

Date: 2026-12-21
Project: Digital Invitation Studio

## 1. Business Logic

### Existing Payment/Subscription Functionality

**None exists.** The project has no payment provider integration, no subscription management, and no feature access controls.

### Feature-Access Architecture

The project uses a configurable feature-gate system where:
- Feature gates are defined in configuration (not hardcoded).
- Components check `hasAccess(feature)` before showing restricted features.
- Backend RLS policies still enforce data ownership regardless of plan.
- UI shows upgrade prompts for restricted features.

### Plan Tiers

| Tier | Description | Target User |
|------|-------------|-------------|
| **Free** | Basic invitation creation, limited templates | Individual users |
| **Standard** | Standard templates, basic customization | Regular users |
| **Premium** | All templates, advanced customization, priority support | Power users |
| **Business** | Organization accounts, team collaboration, API access | Organizations |

## 2. Feature Access

### Feature Gates

| Feature | Free | Standard | Premium | Business |
|---------|------|----------|---------|----------|
| 185 image-based templates | ✅ | ✅ | ✅ | ✅ |
| 26 video templates | ❌ | ❌ | ✅ | ✅ |
| Advanced customization | ❌ | ❌ | ✅ | ✅ |
| Premium media (music, gallery) | ❌ | ✅ | ✅ | ✅ |
| Advanced editor tools | ❌ | ❌ | ✅ | ✅ |
| Unlimited invitations | ✅ | ✅ | ✅ | ✅ |
| Custom domain | ❌ | ❌ | ❌ | ✅ |
| Team collaboration | ❌ | ❌ | ❌ | ✅ |
| API access | ❌ | ❌ | ❌ | ✅ |
| Priority support | ❌ | ❌ | ✅ | ✅ |
| Published invitation analytics | ❌ | ❌ | ✅ | ✅ |

### How Feature Gates Work

1. **Configuration**: Feature access defined in `src/lib/feature-gates.ts`.
2. **Check**: Components call `hasAccess(feature)` before showing UI.
3. **Enforcement**: Backend (Supabase RLS) enforces ownership; UI shows restricted features gracefully.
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

## 3. Payment Provider Architecture

### Provider Abstraction Layer

The application uses a provider-agnostic architecture. Actual payment integration is in a separate adapter.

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
| Payment initiation | None | `provider.initiatePayment(plan)` |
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

## 4. Secure Payment Flow

### Where a Provider is Configured

1. **Payment initiation**: User selects plan → calls `provider.initiatePayment(plan)`.
2. **Server-side verification**: Backend verifies payment with provider.
3. **Payment status handling**: Update subscription status in database.
4. **Webhook validation**: Verify webhook signature from provider.
5. **Subscription status**: Track active/past_due/canceled/paused.
6. **Expiration handling**: Downgrade when subscription expires.
7. **Cancellation handling**: Graceful downgrade, retain data.

### Security Rules

- Never trust frontend payment status.
- Never store sensitive card information directly.
- All payment verification must come from provider's server.
- Webhook signatures must be validated.

## 5. Database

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
| `plan_tier` | TEXT | 'free' \| 'standard' \| 'premium' \| 'business' |
| `stripe_subscription_id` | TEXT | Optional, for Stripe integration |
| `status` | TEXT | 'active' \| 'past_due' \| 'canceled' \| 'paused' |
| `current_period_end` | TIMESTAMP | Optional |
| `created_at` | TIMESTAMP | Default: now |
| `updated_at` | TIMESTAMP | Default: now |

### Migration Guidance

- **Do not run migration unless connecting a payment provider.**
- **Preserve existing data**: `profiles` table untouched.
- **Run migration only when**: Payment provider integration is configured.

## 6. User Experience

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

## 7. Testing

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

## 8. Release Checklist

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

## 9. Important Notes

- **Do not claim payment provider is connected.** The architecture is designed for future integration but no provider is active.
- **Do not store sensitive card information** in frontend code, localStorage, or cookies.
- **Do not trust frontend payment status.** All payment verification must come from the provider's server.
- **Feature gates are configuration-driven.** Adding a new plan tier only requires configuration update, not code changes.
- **Backend RLS still applies.** Subscription data is owned by user, accessible only by that user.
- **Environment variables must be set** before connecting any payment provider.

## 10. Related Skills

- `supabase-backend-security`: Backend security for subscriber data.
- `supabase-data-security`: Data model security with subscriptions.
- `admin-dashboard`: Admin tools for managing subscribers.
- `responsive-quality-assurance`: Pricing page responsive design.
- `production-product-qa`: Payment logic verification gate.
- `production-release-engineering`: Payment provider integration.
- `user-dashboard`: Personal workspace where subscription info is shown.
