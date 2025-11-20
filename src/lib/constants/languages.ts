// Language codes for source and target languages
export const LANGUAGE_CODES = {
  SOURCE: {
    EN: 'en',
    ES: 'es',
    FR: 'fr',
    DE: 'de',
    // Add more languages as needed
  },
  TARGET: {
    TR: 'tr',
    EN: 'en',
    DE: 'de',
    FR: 'fr',
    // Add more languages as needed
  }
} as const;

export const DEFAULT_SOURCE_LANGUAGE = LANGUAGE_CODES.SOURCE.EN;
export const DEFAULT_TARGET_LANGUAGE = LANGUAGE_CODES.TARGET.TR;

// Type exports
export type SourceLanguageCode = typeof LANGUAGE_CODES.SOURCE[keyof typeof LANGUAGE_CODES.SOURCE];
export type TargetLanguageCode = typeof LANGUAGE_CODES.TARGET[keyof typeof LANGUAGE_CODES.TARGET];







