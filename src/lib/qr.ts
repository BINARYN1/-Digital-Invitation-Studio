import QRCode from 'qrcode';

/**
 * Generates a QR code for a public invitation or a personal guest link.
 * Merchant-free and dependency-light: the code is rendered locally.
 */
export async function qrDataUrl(text: string, size = 320): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: size,
    errorCorrectionLevel: 'M',
    color: { dark: '#14120F', light: '#FFFFFF' },
  });
}

export function publicInvitationUrl(slug: string): string {
  return `${window.location.origin}/i/${slug}`;
}

export function guestInvitationUrl(slug: string, guestToken: string): string {
  return `${window.location.origin}/i/${slug}/g/${guestToken}`;
}

/** Downloads a QR PNG without a backend round-trip. */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
