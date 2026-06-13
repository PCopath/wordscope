'use client';

import { useState, useEffect } from 'react';
import { Lightbulb } from 'lucide-react';

interface ExampleSentencesProps {
  exampleSentences: string[];
  word: string;
}

export default function ExampleSentences({ exampleSentences, word }: ExampleSentencesProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (exampleSentences.length === 0) return null;

  // Vurgulamayı güvenli şekilde yapar: ham HTML enjeksiyonu yerine React node döndürür.
  // `word` regex'e girmeden önce kaçırılır (regex injection / ReDoS önlenir).
  const highlightWord = (text: string, word: string) => {
    if (!word) return text;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(\\b${escaped}\\b)`, 'gi');
    return text.split(regex).map((part, index) =>
      part.toLowerCase() === word.toLowerCase() ? (
        <strong key={index} className="text-lg font-bold text-success">
          {part}
        </strong>
      ) : (
        part
      )
    );
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-primary" />
        Example Sentences
      </h3>
      <div className="space-y-3">
        {exampleSentences.map((sentence, index) => {
          // Separate sentence and translation
          const parts = sentence.split('\n');
          const englishSentence = parts[0];
          const turkishTranslation = parts[1];
          
          return (
            <div
              key={index}
              className="bg-success/10 dark:bg-success/20 border-l-4 border-success p-4 rounded-r-lg"
            >
              {isClient ? (
                <>
                  <p className="text-foreground leading-relaxed mb-2">
                    {highlightWord(englishSentence, word)}
                  </p>
                  {turkishTranslation && (
                    <p className="text-muted-foreground text-sm italic leading-relaxed">
                      {highlightWord(turkishTranslation, word)}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-foreground leading-relaxed mb-2">
                    {englishSentence}
                  </p>
                  {turkishTranslation && (
                    <p className="text-muted-foreground text-sm italic leading-relaxed">
                      {turkishTranslation}
                    </p>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
