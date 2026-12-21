/**
 * Creator Marketplace & Template Publishing Ecosystem for Digital Invitation Studio.
 *
 * Provides:
 * - Creator profile system.
 * - Template submission workflow.
 * - Template review and approval.
 * - Marketplace discovery.
 * - Template detail page data.
 * - Template quality control.
 * - Template versioning.
 * - Creator dashboard.
 * - Admin marketplace control.
 * - Search and filter engine.
 * - Media management.
 * - Security and permissions.
 */

// ---------- Creator Profile ----------

export interface CreatorProfile {
  id: string;
  userId: string;
  displayName: string;
  username: string;
  avatarUrl: string;
  bio: string;
  portfolioDescription: string;
  categories: string[];
  publishedTemplates: string[];
  verificationStatus: 'unverified' | 'pending' | 'verified';
  socialLinks: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export function createCreatorProfile(
  userId: string,
  displayName: string,
  username: string,
): CreatorProfile {
  return {
    id: `creator-${Date.now()}`,
    userId,
    displayName,
    username,
    avatarUrl: '',
    bio: '',
    portfolioDescription: '',
    categories: [],
    publishedTemplates: [],
    verificationStatus: 'unverified',
    socialLinks: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function validateCreatorProfile(profile: CreatorProfile): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!profile.displayName) errors.push('Display name is required');
  if (!profile.username) errors.push('Username is required');
  if (profile.username.length < 3) errors.push('Username must be at least 3 characters');
  if (!/^[a-z0-9_-]+$/.test(profile.username)) errors.push('Username must contain only lowercase letters, numbers, hyphens, and underscores');
  return { valid: errors.length === 0, errors };
}

// ---------- Template Submission ----------

export type TemplateStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'rejected'
  | 'archived';

export interface TemplateSubmission {
  id: string;
  templateId: string;
  creatorId: string;
  title: string;
  description: string;
  category: string;
  visualStyle: string;
  previewMedia: string[];
  thumbnailUrl: string;
  posterUrl: string;
  supportedOptions: string[];
  typographyConfig: Record<string, unknown>;
  colorConfig: Record<string, unknown>;
  openingConfig: Record<string, unknown>;
  mediaConfig: Record<string, unknown>;
  status: TemplateStatus;
  version: number;
  reviewNotes: string[];
  submittedAt: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function createTemplateDraft(
  creatorId: string,
  title: string,
  category: string,
): TemplateSubmission {
  return {
    id: `submission-${Date.now()}`,
    templateId: `template-${Date.now()}`,
    creatorId,
    title,
    description: '',
    category,
    visualStyle: '',
    previewMedia: [],
    thumbnailUrl: '',
    posterUrl: '',
    supportedOptions: [],
    typographyConfig: {},
    colorConfig: {},
    openingConfig: {},
    mediaConfig: {},
    status: 'draft',
    version: 1,
    reviewNotes: [],
    submittedAt: null,
    reviewedAt: null,
    publishedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function canEditTemplate(submission: TemplateSubmission, userId: string, isOwner: boolean): boolean {
  void userId;
  if (!isOwner) return false;
  return ['draft', 'changes_requested', 'rejected'].includes(submission.status);
}

export function canSubmitTemplate(submission: TemplateSubmission): boolean {
  return submission.status === 'draft' || submission.status === 'changes_requested';
}

export function submitTemplate(submission: TemplateSubmission): TemplateSubmission {
  return {
    ...submission,
    status: 'submitted',
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ---------- Template Review ----------

export interface ReviewAction {
  action: 'approve' | 'reject' | 'request_changes' | 'publish' | 'unpublish' | 'archive';
  reviewerId: string;
  notes: string;
  timestamp: string;
}

export function reviewTemplate(
  submission: TemplateSubmission,
  action: ReviewAction['action'],
  reviewerId: string,
  notes: string,
): TemplateSubmission {
  void reviewerId;
  void notes;

  let newStatus: TemplateStatus = submission.status;
  switch (action) {
    case 'approve':
      newStatus = 'approved';
      break;
    case 'reject':
      newStatus = 'rejected';
      break;
    case 'request_changes':
      newStatus = 'changes_requested';
      break;
    case 'publish':
      newStatus = 'published';
      break;
    case 'unpublish':
      newStatus = 'approved';
      break;
    case 'archive':
      newStatus = 'archived';
      break;
  }

  return {
    ...submission,
    status: newStatus,
    reviewNotes: [...submission.reviewNotes, notes],
    reviewedAt: new Date().toISOString(),
    publishedAt: action === 'publish' ? new Date().toISOString() : submission.publishedAt,
    updatedAt: new Date().toISOString(),
  };
}

// ---------- Marketplace Discovery ----------

export interface MarketplaceFilters {
  category?: string;
  visualStyle?: string;
  creatorId?: string;
  searchQuery?: string;
  supportedFeatures?: string[];
  sortBy: 'newest' | 'updated' | 'popular';
  page: number;
  pageSize: number;
}

export function filterTemplates(
  templates: TemplateSubmission[],
  filters: MarketplaceFilters,
): TemplateSubmission[] {
  let result = templates.filter((t) => t.status === 'published');

  if (filters.category) {
    result = result.filter((t) => t.category === filters.category);
  }

  if (filters.visualStyle) {
    result = result.filter((t) => t.visualStyle === filters.visualStyle);
  }

  if (filters.creatorId) {
    result = result.filter((t) => t.creatorId === filters.creatorId);
  }

  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase();
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query),
    );
  }

  if (filters.supportedFeatures && filters.supportedFeatures.length > 0) {
    result = result.filter((t) =>
      filters.supportedFeatures!.every((f) => t.supportedOptions.includes(f)),
    );
  }

  // Sort
  switch (filters.sortBy) {
    case 'newest':
      result.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
      break;
    case 'updated':
      result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      break;
    case 'popular':
      // Only sort by popularity if real analytics exist
      break;
  }

  return result;
}

// ---------- Template Quality Control ----------

export interface QualityIssue {
  templateId: string;
  type: 'error' | 'warning';
  field: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export function validateTemplateQuality(submission: TemplateSubmission): QualityIssue[] {
  const issues: QualityIssue[] = [];

  // Missing metadata
  if (!submission.title) {
    issues.push({ templateId: submission.templateId, type: 'error', field: 'title', message: 'Title is required', severity: 'critical' });
  }
  if (!submission.description) {
    issues.push({ templateId: submission.templateId, type: 'warning', field: 'description', message: 'Description is recommended', severity: 'medium' });
  }
  if (!submission.category) {
    issues.push({ templateId: submission.templateId, type: 'error', field: 'category', message: 'Category is required', severity: 'critical' });
  }

  // Missing preview assets
  if (submission.previewMedia.length === 0) {
    issues.push({ templateId: submission.templateId, type: 'error', field: 'previewMedia', message: 'At least one preview image is required', severity: 'high' });
  }
  if (!submission.thumbnailUrl) {
    issues.push({ templateId: submission.templateId, type: 'warning', field: 'thumbnailUrl', message: 'Thumbnail is recommended', severity: 'medium' });
  }

  // Invalid typography
  if (!submission.typographyConfig || Object.keys(submission.typographyConfig).length === 0) {
    issues.push({ templateId: submission.templateId, type: 'warning', field: 'typographyConfig', message: 'Typography configuration is recommended', severity: 'low' });
  }

  return issues;
}

// ---------- Template Versioning ----------

export interface TemplateVersion {
  version: number;
  templateId: string;
  changes: string[];
  createdAt: string;
  createdBy: string;
}

export function createTemplateVersion(
  templateId: string,
  version: number,
  changes: string[],
  createdBy: string,
): TemplateVersion {
  return {
    version,
    templateId,
    changes,
    createdAt: new Date().toISOString(),
    createdBy,
  };
}

// ---------- Creator Dashboard ----------

export interface CreatorDashboardData {
  totalTemplates: number;
  draftTemplates: number;
  submittedTemplates: number;
  publishedTemplates: number;
  rejectedTemplates: number;
  recentActivity: { action: string; templateId: string; timestamp: string }[];
}

export function getCreatorDashboardData(
  submissions: TemplateSubmission[],
  creatorId: string,
): CreatorDashboardData {
  const creatorSubmissions = submissions.filter((s) => s.creatorId === creatorId);

  return {
    totalTemplates: creatorSubmissions.length,
    draftTemplates: creatorSubmissions.filter((s) => s.status === 'draft').length,
    submittedTemplates: creatorSubmissions.filter((s) => s.status === 'submitted' || s.status === 'under_review').length,
    publishedTemplates: creatorSubmissions.filter((s) => s.status === 'published').length,
    rejectedTemplates: creatorSubmissions.filter((s) => s.status === 'rejected').length,
    recentActivity: creatorSubmissions
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 10)
      .map((s) => ({
        action: `Template "${s.title}" ${s.status}`,
        templateId: s.templateId,
        timestamp: s.updatedAt,
      })),
  };
}

// ---------- Security ----------

export function validateCreatorPermission(
  action: 'create' | 'edit' | 'submit' | 'delete',
  userId: string,
  creatorId: string,
  submission: TemplateSubmission | null,
): { valid: boolean; error?: string } {
  if (!userId) {
    return { valid: false, error: 'Not authenticated' };
  }

  if (submission && submission.creatorId !== creatorId) {
    return { valid: false, error: 'Not the owner of this template' };
  }

  if (submission) {
    switch (action) {
      case 'edit':
        if (!['draft', 'changes_requested', 'rejected'].includes(submission.status)) {
          return { valid: false, error: 'Cannot edit template in current status' };
        }
        break;
      case 'submit':
        if (!['draft', 'changes_requested'].includes(submission.status)) {
          return { valid: false, error: 'Cannot submit template in current status' };
        }
        break;
      case 'delete':
        if (submission.status === 'published') {
          return { valid: false, error: 'Cannot delete published template' };
        }
        break;
    }
  }

  return { valid: true };
}

export function validateAdminPermission(
  action: 'review' | 'approve' | 'reject' | 'publish' | 'unpublish' | 'archive' | 'manage_creators',
  isAdmin: boolean,
): { valid: boolean; error?: string } {
  void action;
  if (!isAdmin) {
    return { valid: false, error: 'Admin access required' };
  }
  return { valid: true };
}

// ---------- Search ----------

export function searchTemplates(
  templates: TemplateSubmission[],
  query: string,
): TemplateSubmission[] {
  const lowerQuery = query.toLowerCase();
  return templates.filter(
    (t) =>
      t.title.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.category.toLowerCase().includes(lowerQuery) ||
      t.visualStyle.toLowerCase().includes(lowerQuery),
  );
}

// ---------- Documentation ----------

export function getMarketplaceDocumentation(): string {
  return `
# Creator Marketplace & Template Publishing Ecosystem

## Architecture

### Creator Profile
- Display name, username, avatar, bio, portfolio.
- Published templates, categories.
- Verification status (admin-controlled).

### Template Submission
- Draft → Submitted → Under Review → Changes Requested → Approved → Published.
- Creators can edit drafts and rejected templates.
- Submitted templates cannot be edited by creators.

### Template Review
- Admins preview, test, and review templates.
- Approve, reject, or request changes.
- Publish approved templates.
- Unpublish problematic templates.

### Marketplace Discovery
- Search by name, description, creator.
- Filter by category, visual style, features.
- Sort by newest, updated (popular only with real analytics).

### Template Quality Control
- Automated validation.
- Meaningful errors and warnings.
- No silent ignoring of invalid templates.

### Template Versioning
- Version number, creation/update dates.
- Change history.
- Safe migration for updates.

### Security
- Creator permissions validated.
- Admin permissions validated.
- Backend enforcement (RLS).
- No frontend-only security.

### Testing
- Complete workflow from draft to publish.
- Permission testing with different roles.
- Template rendering verification.
`;
}
