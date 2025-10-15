import { WordDefinition } from '@/types';

interface WordDefinitionsProps {
  definitions: WordDefinition[];
}

export default function WordDefinitions({ definitions }: WordDefinitionsProps) {
  if (!definitions || definitions.length === 0) return null;

  return (
    <div className="flex-1">
      <div className="space-y-2">
        {definitions.map((def, index) => (
          <div
            key={index}
            className="bg-purple-50 border-l-2 border-purple-400 pl-3 pr-2 py-2 rounded-r text-sm"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded text-xs font-medium">
                {def.partOfSpeech || 'Tanım'}
              </span>
              <span className="text-xs text-gray-500">#{index + 1}</span>
            </div>
            
            <p className="text-gray-700 text-xs leading-relaxed mb-1">
              {def.definition}
            </p>
            
            {def.translation && (
              <p className="text-gray-600 text-xs italic">
                <strong>Türkçe:</strong> {def.translation}
              </p>
            )}
            
            {def.example && (
              <p className="text-gray-500 text-xs mt-1 italic">
                <strong>Örnek:</strong> {def.example}
              </p>
            )}
            
            {(def.synonyms && def.synonyms.length > 0) && (
              <div className="mt-1 flex flex-wrap gap-1">
                <span className="text-xs text-gray-500">Eş:</span>
                {def.synonyms.slice(0, 2).map((synonym, synIndex) => (
                  <span
                    key={synIndex}
                    className="bg-green-100 text-green-800 px-1 py-0.5 rounded text-xs"
                  >
                    {synonym}
                  </span>
                ))}
                {def.synonyms.length > 2 && (
                  <span className="text-xs text-gray-500">+{def.synonyms.length - 2}</span>
                )}
              </div>
            )}
            
            {(def.antonyms && def.antonyms.length > 0) && (
              <div className="mt-1 flex flex-wrap gap-1">
                <span className="text-xs text-gray-500">Zıt:</span>
                {def.antonyms.slice(0, 1).map((antonym, antIndex) => (
                  <span
                    key={antIndex}
                    className="bg-red-100 text-red-800 px-1 py-0.5 rounded text-xs"
                  >
                    {antonym}
                  </span>
                ))}
                {def.antonyms.length > 1 && (
                  <span className="text-xs text-gray-500">+{def.antonyms.length - 1}</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
