import { useEffect } from 'react';
import { absoluteUrl, siteOrigin } from '../lib/site';

interface SeoProps {
  title: string;
  description?: string;
  /** Absolute image URL used by Open Graph and Twitter cards. */
  image?: string;
  /** Canonical absolute URL. Defaults to the current URL without the query. */
  url?: string;
  type?: 'website' | 'article' | 'profile';
  /** Draft and private screens must not be indexed. */
  noindex?: boolean;
  /** BCP 47 tag, for example `uz`, `ru`, `en`. */
  locale?: string;
  /** schema.org payload(s) rendered as JSON-LD. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const MANAGED = 'data-seo';

const OG_LOCALES: Record<string, string> = {
  uz: 'uz_UZ',
  ru: 'ru_RU',
  en: 'en_US',
};

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function clamp(value: string, max: number): string {
  const text = clean(value);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function absoluteHttpUrl(value: string | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('data:')) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return absoluteUrl(trimmed);
  return '';
}

function defaultCanonical(): string {
  if (typeof window === 'undefined') return `${siteOrigin()}/`;
  const { pathname, search, hash } = window.location;
  const url = new URL(`${pathname}${search}${hash}`, siteOrigin());
  url.search = '';
  url.hash = '';
  return url.toString();
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    tag.setAttribute(MANAGED, '');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  let tag = document.head.querySelector<HTMLLinkElement>(selector);
  if (!href) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('link');
    tag.rel = rel;
    if (hreflang) tag.setAttribute('hreflang', hreflang);
    tag.setAttribute(MANAGED, '');
    document.head.appendChild(tag);
  }
  tag.href = href;
}

/**
 * Route metadata: title, description, canonical, Open Graph, Twitter card and
 * optional JSON-LD. Values are written as text, never as HTML, so invitation
 * text cannot inject markup.
 */
export function Seo({
  title,
  description,
  image,
  url,
  type = 'website',
  noindex = false,
  locale = 'uz',
  jsonLd,
}: SeoProps) {
  const finalTitle = clamp(title, 80);
  const finalDescription = description ? clamp(description, 180) : '';
  const lang = locale.split('-')[0].toLowerCase();
  const ogLocale = OG_LOCALES[lang] ?? 'uz_UZ';

  useEffect(() => {
    document.title = finalTitle;
    if (document.documentElement.lang !== lang) {
      document.documentElement.lang = lang;
    }

    const canonical = absoluteHttpUrl(url) || defaultCanonical();
    const absoluteImage = absoluteHttpUrl(image);

    if (finalDescription) upsertMeta('name', 'description', finalDescription);
    upsertLink('canonical', noindex ? '' : canonical);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

    upsertMeta('property', 'og:title', finalTitle);
    upsertMeta('property', 'og:description', finalDescription);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', noindex ? '' : canonical);
    upsertMeta('property', 'og:site_name', 'Taklifnoma Studio');
    upsertMeta('property', 'og:locale', ogLocale);
    for (const alt of ['uz_UZ', 'ru_RU', 'en_US']) {
      if (alt !== ogLocale) upsertMeta('property', 'og:locale:alternate', alt);
    }
    upsertMeta('property', 'og:image', absoluteImage);
    upsertMeta('property', 'og:image:secure_url', absoluteImage);
    upsertMeta('property', 'og:image:type', absoluteImage ? 'image/jpeg' : '');
    upsertMeta('property', 'og:image:width', absoluteImage ? '1392' : '');
    upsertMeta('property', 'og:image:height', absoluteImage ? '752' : '');
    upsertMeta('property', 'og:image:alt', absoluteImage ? finalTitle : '');

    upsertMeta('name', 'twitter:card', absoluteImage ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', finalTitle);
    upsertMeta('name', 'twitter:description', finalDescription);
    upsertMeta('name', 'twitter:image', absoluteImage);

    for (const alt of ['uz', 'ru', 'en']) {
      upsertLink('alternate', alt === lang ? '' : `${canonical}?lang=${alt}`, alt);
    }
  }, [finalTitle, finalDescription, image, url, type, noindex, lang, ogLocale]);

  useEffect(() => {
    const existing = document.head.querySelectorAll('script[data-seo-jsonld]');
    existing.forEach((node) => node.remove());
    if (!jsonLd) return;
    const payload = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
    payload.forEach((item) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', '');
      // JSON.stringify escapes quotes; `<` is escaped so the payload cannot
      // close the script element.
      script.textContent = JSON.stringify(item).replace(/</g, '\\u003c');
      document.head.appendChild(script);
    });
    return () => {
      document.head.querySelectorAll('script[data-seo-jsonld]').forEach((node) => node.remove());
    };
  }, [jsonLd]);

  return null;
}
