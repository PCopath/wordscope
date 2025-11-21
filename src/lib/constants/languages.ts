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
}

export const LANGUAGE_DETAILS: Record<string, LanguageDetail> = {
  en: { name: 'English', nativeName: 'English', flag: '🇺🇸' },
  tr: { name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
};
