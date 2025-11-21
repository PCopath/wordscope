'use client';

import { WordDefinition } from '@/types';
import { useLearningContext } from '@/context/LearningContext';
import { LANGUAGE_DETAILS } from '@/lib/constants/languages';

interface WordDefinitionsProps {
  definitions: WordDefinition[];
}

export default function WordDefinitions({ definitions }: WordDefinitionsProps) {
  const { targetLanguage } = useLearningContext();
  const targetLangName = LANGUAGE_DETAILS[targetLanguage]?.nativeName || targetLanguage.toUpperCase();
  if (!definitions || definitions.length === 0) return null;

  return (
    <div className="flex-1">
      <div className="space-y-2">
        {definitions.map((def, index) => (
          <div
            key={index}
            className="bg-primary/10 dark:bg-primary/20 border-l-2 border-primary pl-3 pr-2 py-2 rounded-r text-sm"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-primary/20 dark:bg-primary/30 text-primary dark:text-primary-foreground px-1.5 py-0.5 rounded text-xs font-medium">
                {def.partOfSpeech || 'Definition'}
              </span>
              <span className="text-xs text-muted-foreground">#{index + 1}</span>
            </div>
            
            <p className="text-foreground text-xs leading-relaxed mb-1">
              {def.definition}
            </p>
            
            {def.translation && (
              <p className="text-muted-foreground text-xs italic">
                <strong>{targetLangName}:</strong> {def.translation}
              </p>
            )}
            
            {def.example && (
              <p className="text-muted-foreground text-xs mt-1 italic">
                <strong>Example:</strong> {def.example}
              </p>
            )}
            
            {(def.synonyms && def.synonyms.length > 0) && (
              <div className="mt-1 flex flex-wrap gap-1">
                <span className="text-xs text-muted-foreground">Syn:</span>
                {def.synonyms.slice(0, 2).map((synonym, synIndex) => (
                  <span
                    key={synIndex}
                    className="bg-success/20 dark:bg-success/30 text-success dark:text-success-foreground px-1 py-0.5 rounded text-xs"
                  >
                    {synonym}
                  </span>
                ))}
                {def.synonyms.length > 2 && (
                  <span className="text-xs text-muted-foreground">+{def.synonyms.length - 2}</span>
                )}
              </div>
            )}
            
            {(def.antonyms && def.antonyms.length > 0) && (
              <div className="mt-1 flex flex-wrap gap-1">
                <span className="text-xs text-muted-foreground">Ant:</span>
                {def.antonyms.slice(0, 1).map((antonym, antIndex) => (
                  <span
                    key={antIndex}
                    className="bg-destructive/20 dark:bg-destructive/30 text-destructive dark:text-destructive-foreground px-1 py-0.5 rounded text-xs"
                  >
                    {antonym}
                  </span>
                ))}
                {def.antonyms.length > 1 && (
                  <span className="text-xs text-muted-foreground">+{def.antonyms.length - 1}</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
