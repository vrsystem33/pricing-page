export const DEFAULT_COUNTRY: string = (import.meta.env.VITE_DEFAULT_COUNTRY ?? 'BR').toUpperCase();

const PORTUGAL_TIMEZONES = ['Europe/Lisbon', 'Atlantic/Azores', 'Atlantic/Madeira'];

function countryFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get('country');
  return value && /^[a-zA-Z]{2}$/.test(value) ? value.toUpperCase() : null;
}

function isPortugal(): boolean {
  const locale = typeof navigator !== 'undefined' ? navigator.language : '';
  let timeZone = '';
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  } catch {
    timeZone = '';
  }
  return /^pt-PT$/i.test(locale) || PORTUGAL_TIMEZONES.includes(timeZone);
}

/** URL ?country= first, then the active i18n language + browser locale/timezone. */
export function resolveCountry(language: string): string {
  const fromUrl = countryFromUrl();
  if (fromUrl) return fromUrl;

  const lang = language.toLowerCase();
  if (lang.startsWith('pt')) {
    if (/^pt-pt$/.test(lang) || isPortugal()) return 'PT';
    return 'BR';
  }
  if (lang.startsWith('en')) return 'US';
  return DEFAULT_COUNTRY;
}

/** Locale used for number formatting and the register `language` field. */
export function toIntlLocale(language: string): string {
  return language.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US';
}

export function toApiLanguage(language: string): 'pt-BR' | 'en-US' {
  return language.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US';
}
