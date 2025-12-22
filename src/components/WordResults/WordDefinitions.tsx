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
      <div className="space-y-4">
        {definitions.map((def, index) => (
          <div
            key={index}
            className="bg-[#F2F2F2] dark:bg-muted border-l-8 border-black pl-4 pr-4 py-4 relative"
          >
            {/* Turuncu partOfSpeech etiketi */}
            {def.partOfSpeech && (
              <div className="mb-3">
                <span className="inline-block px-3 py-1 bg-[#FF6B35] text-white text-xs font-bold uppercase tracking-wide">
                  {def.partOfSpeech}
                </span>
              </div>
            )}
            
            {/* Tanım - kalın siyah metin */}
            <p className="text-black dark:text-foreground text-base font-bold leading-relaxed mb-3">
              {def.definition}
            </p>
            
            {/* İnce gri yatay çizgi */}
            {def.translation && (
              <>
                <div className="border-t border-gray-300 dark:border-gray-600 my-3"></div>
                
                {/* Çeviri - küçük font, açık gri */}
                <p className="text-gray-600 dark:text-muted-foreground text-sm leading-relaxed">
                  {def.translation}
                </p>
              </>
            )}
            
            {def.example && (
              <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600">
                <p className="text-sm text-foreground">
                  <span className="font-medium">Example:</span> {def.example}
                </p>
              </div>
            )}
            
            {(def.synonyms && def.synonyms.length > 0) && (
              <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600 flex flex-wrap gap-1">
                <span className="text-xs text-muted-foreground">Syn:</span>
                {def.synonyms.slice(0, 2).map((synonym, synIndex) => (
                  <span
                    key={synIndex}
                    className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-1 py-0.5 rounded text-xs"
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
              <div className="mt-2 flex flex-wrap gap-1">
                <span className="text-xs text-muted-foreground">Ant:</span>
                {def.antonyms.slice(0, 1).map((antonym, antIndex) => (
                  <span
                    key={antIndex}
                    className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 px-1 py-0.5 rounded text-xs"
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
