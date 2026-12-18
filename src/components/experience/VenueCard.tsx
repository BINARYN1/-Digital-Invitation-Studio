import { useState } from 'react';
import { mapLinks } from '../../lib/experience';
import { t, type Language } from '../../lib/i18n';
import { safeUrl } from '../../lib/safeUrl';
import { Icon } from '../Icon';

interface VenueCardProps {
  venue: string;
  address: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
  /** Real venue photograph shipped with the studio. */
  image: string;
  language?: Language;
}

/**
 * Venue block: a real photograph, the written address, and both map services.
 * There is no embedded map — that would need a key and would break offline, so
 * the buttons open the guest's own maps app instead.
 */
export function VenueCard({ venue, address, lat, lng, mapUrl, image, language = 'uz' }: VenueCardProps) {
  const links =
    typeof lat === 'number' && typeof lng === 'number'
      ? { query: `${lat},${lng}`, google: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, yandex: `https://yandex.com/maps/?text=${lat},${lng}` }
      : mapLinks(venue, address);
  const safeMap = mapUrl && safeUrl(mapUrl, 'link') ? (safeUrl(mapUrl, 'link') as string) : null;
  const imageSrc = safeUrl(image, 'image') ?? '/images/venue.jpg';
  const [copied, setCopied] = useState(false);
  const tr = (key: Parameters<typeof t>[1]) => t(language, key);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.query);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="xp-venue">
      <div className="xp-venue__media">
        <img
          src={imageSrc}
          alt={venue || 'To‘yxona'}
          loading="lazy"
          decoding="async"
        />
        <span className="xp-venue__tag">{tr('place')}</span>
      </div>

      <div className="xp-venue__plate">
        <span className="xp-eyebrow">{tr('place')}</span>
        <h3 className="xp-venue__name">{venue || 'Joy nomi kiritilmagan'}</h3>
        {address ? <p className="xp-venue__address">{address}</p> : null}

        <div className="xp-venue__actions">
          <a className="xp-btn xp-btn--solid" href={safeMap ?? links.google} target="_blank" rel="noreferrer">
            <Icon name="map-pin" size={15} />
            Google Maps
          </a>
          <a className="xp-btn" href={links.yandex} target="_blank" rel="noreferrer">
            <Icon name="map-pin" size={15} />
            Yandex Maps
          </a>
          <button type="button" className="xp-btn xp-btn--ghost" onClick={copy}>
            <Icon name={copied ? 'check' : 'copy'} size={15} />
            {copied ? tr('copied') : tr('copyAddress')}
          </button>
        </div>

        <p className="xp-venue__hint">{tr('mapHint')}</p>
      </div>
    </div>
  );
}
