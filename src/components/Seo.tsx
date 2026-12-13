import { useEffect } from 'react';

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

function upsertLink(rel: string, href: string): void {
  let tag = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('link');
    tag.rel = rel;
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
  useEffect(() => {
    document.title = title;

    const canonical = url ?? `${window.location.origin}${window.location.pathname}`;
    const absoluteImage = image
      ? image.startsWith('data:')
        ? '' // data URLs cannot be used by social crawlers
        : image.startsWith('http')
          ? image
          : `${window.location.origin}${image}`
      : '';

    if (description) upsertMeta('name', 'description', description);
    upsertLink('canonical', noindex ? '' : canonical);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description ?? '');
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:site_name', 'Taklifnoma Studio');
    upsertMeta('property', 'og:locale', locale);
    upsertMeta('property', 'og:image', absoluteImage);

    upsertMeta('name', 'twitter:card', absoluteImage ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description ?? '');
    upsertMeta('name', 'twitter:image', absoluteImage);
  }, [title, description, image, url, type, noindex, locale]);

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
