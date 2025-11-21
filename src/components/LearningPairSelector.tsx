'use client';

import { useLearningContext } from '@/context/LearningContext';
import { LANGUAGE_CODES, LANGUAGE_DETAILS, SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages';
import { useTranslations } from 'next-intl';

export default function LearningPairSelector() {
  const { sourceLanguage, targetLanguage, setSourceLanguage, setTargetLanguage, isLoading } = useLearningContext();
  const t = useTranslations('Language');

  if (isLoading) return null;

  return (
    <div className="flex flex-col gap-3 p-3 bg-card rounded-lg border border-border shadow-sm max-w-xs">
      <h3 className="font-semibold text-sm">{t('learningSettings')}</h3>
      
      <div className="space-y-2">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">{t('sourceLanguage')}</label>
          <select 
            value={sourceLanguage} 
            onChange={(e) => setSourceLanguage(e.target.value as SourceLanguageCode)}
            className="w-full p-1.5 text-sm rounded border bg-background focus:ring-1 focus:ring-primary"
          >
            {Object.values(LANGUAGE_CODES.SOURCE).map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_DETAILS[code]?.flag} {LANGUAGE_DETAILS[code]?.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">{t('targetLanguage')}</label>
          <select 
            value={targetLanguage} 
            onChange={(e) => setTargetLanguage(e.target.value as TargetLanguageCode)}
            className="w-full p-1.5 text-sm rounded border bg-background focus:ring-1 focus:ring-primary"
          >
            {Object.values(LANGUAGE_CODES.TARGET).map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_DETAILS[code]?.flag} {LANGUAGE_DETAILS[code]?.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

