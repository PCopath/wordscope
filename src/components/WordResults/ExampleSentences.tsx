'use client';

import { useState, useEffect } from 'react';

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

  const highlightWord = (text: string, word: string) => {
    const regex = new RegExp(`\\b(${word})\\b`, 'gi');
    return text.replace(regex, '<strong class="text-lg font-bold text-green-600">$1</strong>');
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
        💡 Örnek Cümleler
      </h3>
      <div className="space-y-3">
        {exampleSentences.map((sentence, index) => {
          // Cümle ve çeviriyi ayır
          const parts = sentence.split('\n');
          const englishSentence = parts[0];
          const turkishTranslation = parts[1];
          
          return (
            <div
              key={index}
              className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg"
            >
              {isClient ? (
                <>
                  <p 
                    className="text-gray-700 leading-relaxed mb-2"
                    dangerouslySetInnerHTML={{ __html: highlightWord(englishSentence, word) }}
                  />
                  {turkishTranslation && (
                    <p 
                      className="text-gray-600 text-sm italic leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: highlightWord(turkishTranslation, word) }}
                    />
                  )}
                </>
              ) : (
                <>
                  <p className="text-gray-700 leading-relaxed mb-2">
                    {englishSentence}
                  </p>
                  {turkishTranslation && (
                    <p className="text-gray-600 text-sm italic leading-relaxed">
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
