/**
 * Template Recommendation Engine for Digital Invitation Studio.
 *
 * Transparent rule-based recommendation system.
 * Does NOT use AI. Rules are based on actual template metadata.
 *
 * Recommends templates based on:
 * - Event category (nikoh, fotiha, sunnat, etc.)
 * - Visual style (luxury, minimal, traditional, etc.)
 * - Preferred colors (from palette)
 * - Video availability (video vs image templates)
 * - Animation style (3D envelope, 3D book, curtain, etc.)
 * - Photography requirements (cover, portrait, secondary)
 * - Design complexity (simple, moderate, complex)
 */

import type { Template } from './types';
import { TEMPLATES } from './templates/catalog';

export type RecommendationFilter = {
  category?: string;
  style?: string;
  colorPreference?: string;
  videoRequired?: boolean;
  threeDMode?: 'envelope' | 'book' | 'none';
  photoRequirement?: 'cover' | 'portrait' | 'secondary';
  complexity?: 'simple' | 'moderate' | 'complex';
  maxResults?: number;
};

export interface RecommendationReason {
  type: 'category' | 'style' | 'color' | 'video' | 'animation' | 'photo' | 'complexity' | 'featured' | 'trait';
  message: string;
  weight: number;
}

export interface TemplateRecommendation {
  template: Template;
  score: number;
  reasons: RecommendationReason[];
  similarTemplates: Template[];
}

export interface RecommendationResult {
  recommendations: TemplateRecommendation[];
  alternatives: Template[];
  totalCandidates: number;
  filtersApplied: string[];
}

/**
 * Filter templates by published/active status.
 * Never recommend missing, unpublished or invalid templates.
 */
function getEligibleTemplates(): Template[] {
  return TEMPLATES.filter((t) => !t.archived);
}

/**
 * Score a template against user preferences.
 */
function scoreTemplate(template: Template, filters: RecommendationFilter): { score: number; reasons: RecommendationReason[] } {
  let score = 0;
  const reasons: RecommendationReason[] = [];

  // Category match (highest weight)
  if (filters.category && template.category === filters.category) {
    score += 30;
    reasons.push({ type: 'category', message: `Mos kategoriya: ${template.category}`, weight: 30 });
  }

  // Style match
  if (filters.style && template.style === filters.style) {
    score += 20;
    reasons.push({ type: 'style', message: `Mos uslub: ${template.style}`, weight: 20 });
  }

  // Video availability match
  if (filters.videoRequired !== undefined) {
    const hasVideo = template.traits.some((t) => t.toLowerCase().includes('video')) ||
      template.id.startsWith('video-') || template.id.startsWith('cinematic');
    if (filters.videoRequired === hasVideo) {
      score += 15;
      reasons.push({ type: 'video', message: filters.videoRequired ? 'Video mavjud' : 'Rasm asosida', weight: 15 });
    }
  }

  // 3D animation match
  if (filters.threeDMode && template.threeD === filters.threeDMode) {
    score += 15;
    reasons.push({ type: 'animation', message: `3D animatsiya: ${template.threeD}`, weight: 15 });
  }

  // Photo requirement match
  if (filters.photoRequirement && template.photo === filters.photoRequirement) {
    score += 10;
    reasons.push({ type: 'photo', message: `Foto: ${template.photo}`, weight: 10 });
  }

  // Featured bonus
  if (template.featured) {
    score += 10;
    reasons.push({ type: 'featured', message: 'Tavsiya etilgan', weight: 10 });
  }

  // Color preference (check palette name)
  if (filters.colorPreference) {
    const colorLower = filters.colorPreference.toLowerCase();
    if (template.palette.name.toLowerCase().includes(colorLower)) {
      score += 10;
      reasons.push({ type: 'color', message: `Rang mosligi: ${template.palette.name}`, weight: 10 });
    }
  }

  // Complexity (based on traits count and features)
  if (filters.complexity) {
    const complexity = getComplexity(template);
    if (complexity === filters.complexity) {
      score += 10;
      reasons.push({ type: 'complexity', message: `Murakkablik: ${complexity}`, weight: 10 });
    }
  }

  return { score, reasons };
}

/**
 * Determine template complexity based on traits and features.
 */
function getComplexity(template: Template): 'simple' | 'moderate' | 'complex' {
  const traitCount = template.traits.length;
  const has3D = template.threeD !== 'none';
  const hasVideo = template.traits.some((t) => t.toLowerCase().includes('video')) ||
    template.id.startsWith('video-') || template.id.startsWith('cinematic');

  let score = traitCount;
  if (has3D) score += 3;
  if (hasVideo) score += 2;

  if (score <= 4) return 'simple';
  if (score <= 7) return 'moderate';
  return 'complex';
}

/**
 * Find similar templates based on shared traits and category.
 */
function findSimilarTemplates(template: Template, allTemplates: Template[], limit: number = 3): Template[] {
  const similar = allTemplates
    .filter((t) => t.id !== template.id && t.category === template.category)
    .map((t) => {
      const sharedTraits = t.traits.filter((trait) => template.traits.includes(trait));
      return { template: t, sharedCount: sharedTraits.length };
    })
    .sort((a, b) => b.sharedCount - a.sharedCount)
    .slice(0, limit)
    .map((s) => s.template);

  // If not enough same-category, add from other categories with shared traits
  if (similar.length < limit) {
    const remaining = limit - similar.length;
    const otherCategory = allTemplates
      .filter((t) => t.id !== template.id && !similar.some((s) => s.id === t.id))
      .map((t) => {
        const sharedTraits = t.traits.filter((trait) => template.traits.includes(trait));
        return { template: t, sharedCount: sharedTraits.length };
      })
      .sort((a, b) => b.sharedCount - a.sharedCount)
      .slice(0, remaining)
      .map((s) => s.template);
    similar.push(...otherCategory);
  }

  return similar;
}

/**
 * Main recommendation function.
 */
export function recommendTemplates(filters: RecommendationFilter): RecommendationResult {
  const eligible = getEligibleTemplates();
  const maxResults = filters.maxResults ?? 10;

  // Score all eligible templates
  const scored = eligible.map((template) => {
    const { score, reasons } = scoreTemplate(template, filters);
    return { template, score, reasons };
  });

  // Sort by score descending, then by featured, then by name
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.template.featured !== b.template.featured) return a.template.featured ? -1 : 1;
    return a.template.name.localeCompare(b.template.name);
  });

  // Filter out zero-score templates if filters were applied
  const hasFilters = Object.keys(filters).some((k) => k !== 'maxResults' && filters[k as keyof RecommendationFilter] !== undefined);
  const filtered = hasFilters ? scored.filter((s) => s.score > 0) : scored;

  // Take top results
  const top = filtered.slice(0, maxResults);

  // Build recommendations with similar templates
  const recommendations: TemplateRecommendation[] = top.map((item) => ({
    template: item.template,
    score: item.score,
    reasons: item.reasons,
    similarTemplates: findSimilarTemplates(item.template, eligible, 3),
  }));

  // Alternatives: templates that didn't make the top list but have some score
  const alternativeIds = new Set(recommendations.map((r) => r.template.id));
  const alternatives = scored
    .filter((s) => !alternativeIds.has(s.template.id) && s.score > 0)
    .slice(0, 5)
    .map((s) => s.template);

  // Filters applied summary
  const filtersApplied: string[] = [];
  if (filters.category) filtersApplied.push(`Kategoriya: ${filters.category}`);
  if (filters.style) filtersApplied.push(`Uslub: ${filters.style}`);
  if (filters.colorPreference) filtersApplied.push(`Rang: ${filters.colorPreference}`);
  if (filters.videoRequired !== undefined) filtersApplied.push(filters.videoRequired ? 'Video kerak' : 'Rasm asosida');
  if (filters.threeDMode) filtersApplied.push(`3D: ${filters.threeDMode}`);
  if (filters.photoRequirement) filtersApplied.push(`Foto: ${filters.photoRequirement}`);
  if (filters.complexity) filtersApplied.push(`Murakkablik: ${filters.complexity}`);

  return {
    recommendations,
    alternatives,
    totalCandidates: eligible.length,
    filtersApplied,
  };
}

/**
 * Get available filter options based on actual template metadata.
 */
export function getFilterOptions() {
  const eligible = getEligibleTemplates();

  const categories = [...new Set(eligible.map((t) => t.category))].sort();
  const styles = [...new Set(eligible.map((t) => t.style).filter(Boolean))].sort() as string[];
  const palettes = [...new Set(eligible.map((t) => t.palette.name))].sort();
  const threeDModes = [...new Set(eligible.map((t) => t.threeD))].sort();
  const photoTypes = [...new Set(eligible.map((t) => t.photo))].sort();

  return {
    categories,
    styles,
    palettes,
    threeDModes,
    photoTypes,
    complexities: ['simple', 'moderate', 'complex'] as const,
  };
}

/**
 * Get templates similar to a given template.
 */
export function getSimilarTemplates(templateId: string, limit: number = 5): Template[] {
  const eligible = getEligibleTemplates();
  const template = eligible.find((t) => t.id === templateId);
  if (!template) return [];
  return findSimilarTemplates(template, eligible, limit);
}

/**
 * Get recommended templates for a category (quick recommendation).
 */
export function getQuickRecommendations(category: string, limit: number = 5): Template[] {
  const result = recommendTemplates({ category, maxResults: limit });
  return result.recommendations.map((r) => r.template);
}
