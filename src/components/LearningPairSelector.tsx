'use client';

import { useLearningContext } from '@/context/LearningContext';
import { LANGUAGE_CODES, LANGUAGE_DETAILS, SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages';

export default function LearningPairSelector() {
  const { sourceLanguage, targetLanguage, setSourceLanguage, setTargetLanguage, isLoading } = useLearningContext();

  if (isLoading) return null;

  return (
    <div className="flex flex-col gap-4 p-4 w-full">
      <div className="flex items-center justify-between border-b border-border/40 pb-2">
        <h3 className="font-medium text-sm text-foreground">Language Preferences</h3>
      </div>
      
      <div className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Source Language</label>
          <div className="relative">
            <select 
              value={sourceLanguage} 
              onChange={(e) => setSourceLanguage(e.target.value as SourceLanguageCode)}
              className="w-full p-2.5 text-sm rounded-lg border border-border bg-background/50 hover:bg-accent/50 transition-colors focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer"
            >
              {Object.values(LANGUAGE_CODES.SOURCE).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_DETAILS[code]?.flag} {LANGUAGE_DETAILS[code]?.name}
                </option>
              ))}
            </select>
            <div className="absolute right-2.5 top-2.5 pointer-events-none opacity-50">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center text-muted-foreground/40 -my-1">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>
        </div>

        <div className="grid gap-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Target Language</label>
          <div className="relative">
            <select 
              value={targetLanguage} 
              onChange={(e) => setTargetLanguage(e.target.value as TargetLanguageCode)}
              className="w-full p-2.5 text-sm rounded-lg border border-border bg-background/50 hover:bg-accent/50 transition-colors focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer"
            >
              {Object.values(LANGUAGE_CODES.TARGET).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_DETAILS[code]?.flag} {LANGUAGE_DETAILS[code]?.name}
                </option>
              ))}
            </select>
            <div className="absolute right-2.5 top-2.5 pointer-events-none opacity-50">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

