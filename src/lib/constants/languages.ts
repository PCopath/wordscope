// Language codes for source and target languages
export const LANGUAGE_CODES = {
  SOURCE: {
    EN: 'en',
    ES: 'es',
    FR: 'fr',
    DE: 'de',
    IT: 'it',
    PT: 'pt',
    RU: 'ru',
  },
  TARGET: {
    TR: 'tr',
    EN: 'en',
    DE: 'de',
    FR: 'fr',
    ES: 'es',
    IT: 'it',
    PT: 'pt',
    RU: 'ru',
  }
} as const;

export const DEFAULT_SOURCE_LANGUAGE = LANGUAGE_CODES.SOURCE.EN;
export const DEFAULT_TARGET_LANGUAGE = LANGUAGE_CODES.TARGET.TR;

// Type exports
export type SourceLanguageCode = typeof LANGUAGE_CODES.SOURCE[keyof typeof LANGUAGE_CODES.SOURCE];
export type TargetLanguageCode = typeof LANGUAGE_CODES.TARGET[keyof typeof LANGUAGE_CODES.TARGET];

export interface LanguageDetail {
  name: string;
  nativeName: string;
  flag: string;
  countryCode: string;
}

export const LANGUAGE_DETAILS: Record<string, LanguageDetail> = {
  en: { name: 'English', nativeName: 'English', flag: '🇺🇸', countryCode: 'us' },
  tr: { name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', countryCode: 'tr' },
  de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', countryCode: 'de' },
  fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷', countryCode: 'fr' },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', countryCode: 'es' },
  it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', countryCode: 'it' },
  pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', countryCode: 'pt' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', countryCode: 'ru' },
};

export function getFlagUrl(langCode: string, width: number = 40): string {
  const detail = LANGUAGE_DETAILS[langCode];
  if (!detail) return '';
  return `https://flagcdn.com/w${width}/${detail.countryCode}.png`;
}
