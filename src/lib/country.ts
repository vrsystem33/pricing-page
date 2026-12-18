export const DEFAULT_COUNTRY: string = (import.meta.env.VITE_DEFAULT_COUNTRY ?? 'BR').toUpperCase();

/**
 * IANA time zone -> ISO country for the regions that have a plan catalog.
 * The UI language is never used here: an English browser in Brazil must still get BR/BRL.
 */
const TIMEZONE_COUNTRY: Readonly<Record<string, string>> = {
  // Brazil
  'America/Sao_Paulo': 'BR',
  'America/Bahia': 'BR',
  'America/Fortaleza': 'BR',
  'America/Recife': 'BR',
  'America/Maceio': 'BR',
  'America/Belem': 'BR',
  'America/Araguaina': 'BR',
  'America/Santarem': 'BR',
  'America/Manaus': 'BR',
  'America/Boa_Vista': 'BR',
  'America/Porto_Velho': 'BR',
  'America/Cuiaba': 'BR',
  'America/Campo_Grande': 'BR',
  'America/Rio_Branco': 'BR',
  'America/Eirunepe': 'BR',
  'America/Noronha': 'BR',
  'Brazil/East': 'BR',
  'Brazil/West': 'BR',
  'Brazil/Acre': 'BR',
  'Brazil/DeNoronha': 'BR',
  // Portugal
  'Europe/Lisbon': 'PT',
  'Atlantic/Azores': 'PT',
  'Atlantic/Madeira': 'PT',
  Portugal: 'PT',
  // United States
  'America/New_York': 'US',
  'America/Detroit': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Boise': 'US',
  'America/Phoenix': 'US',
  'America/Los_Angeles': 'US',
  'America/Anchorage': 'US',
  'America/Juneau': 'US',
  'America/Sitka': 'US',
  'America/Nome': 'US',
  'America/Adak': 'US',
  'America/Menominee': 'US',
  'Pacific/Honolulu': 'US',
  'US/Eastern': 'US',
  'US/Central': 'US',
  'US/Mountain': 'US',
  'US/Pacific': 'US',
  'US/Alaska': 'US',
  'US/Hawaii': 'US',
  'US/Arizona': 'US',
};

const US_TIMEZONE_PREFIXES = ['America/Indiana/', 'America/Kentucky/', 'America/North_Dakota/'];

function countryFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = new URLSearchParams(window.location.search).get('country');
    return value && /^[a-zA-Z]{2}$/.test(value) ? value.toUpperCase() : null;
  } catch {
    return null;
  }
}

function countryFromTimeZone(): string | null {
  let timeZone = '';
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  } catch {
    return null;
  }
  if (!timeZone) return null;

  const direct = TIMEZONE_COUNTRY[timeZone];
  if (direct) return direct;

  return US_TIMEZONE_PREFIXES.some((prefix) => timeZone.startsWith(prefix)) ? 'US' : null;
}

/**
 * Visitor country for the plan catalog: `?country=` override, then the browser time zone.
 * Returns `null` when unknown so the API can resolve it (CDN geo header, then its BR default).
 */
export function detectCountry(): string | null {
  return countryFromUrl() ?? countryFromTimeZone();
}

/** Locale used for number formatting and the register `language` field. */
export function toIntlLocale(language: string): string {
  return language.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US';
}

export function toApiLanguage(language: string): 'pt-BR' | 'en-US' {
  return language.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US';
}
