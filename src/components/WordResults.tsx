'use client';

import { WordResultsProps } from '@/types';

interface WordResultsWithPaginationProps extends WordResultsProps {
  onPageChange?: (page: number) => void;
}

export default function WordResults({ result, isLoading = false, onPageChange }: WordResultsWithPaginationProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-4">🔍</div>
          <p>Bir kelime arayarak sonuçları burada görebilirsiniz.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-gray-800">
            {result.word}
          </h2>
          <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
            📊 {result.wordCount} kez geçiyor
          </div>
        </div>
        <p className="text-lg text-blue-600 font-medium">
          {result.translation}
        </p>
      </div>

      {/* Word Definitions */}
      {result.definitions && result.definitions.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
            📚 Kelime Anlamları
          </h3>
          <div className="space-y-3">
            {result.definitions.map((def, index) => (
              <div
                key={index}
                className="bg-purple-50 border-l-4 border-purple-400 p-4 rounded-r-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-medium">
                    {def.partOfSpeech || 'Tanım'}
                  </span>
                  <span className="text-xs text-gray-500">#{index + 1}</span>
                </div>
                
                <p className="text-gray-700 leading-relaxed mb-2">
                  {def.definition}
                </p>
                
                {def.translation && (
                  <p className="text-gray-600 text-sm italic leading-relaxed">
                    {def.translation}
                  </p>
                )}
                
                {def.example && (
                  <div className="mt-2 p-2 bg-white rounded border-l-2 border-purple-300">
                    <p className="text-sm text-gray-600">
                      <strong>Örnek:</strong> {def.example}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Book Sentences */}
      {result.bookSentences.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center justify-between">
            <span className="flex items-center">
              📖 Kitapta Bulunan Cümleler
            </span>
            <span className="text-sm text-gray-500 font-normal">
              (Sayfa {result.currentPage} / {result.totalPages})
            </span>
          </h3>
          <div className="space-y-3">
            {result.bookSentences.map((sentenceData, index) => {
              // Cümle ve çeviriyi ayır
              const parts = sentenceData.sentence.split('\n');
              const englishSentence = parts[0];
              const turkishTranslation = parts[1];
              
              // Aranan kelimeyi vurgula
              const highlightWord = (text: string, word: string) => {
                const regex = new RegExp(`\\b(${word})\\b`, 'gi');
                return text.replace(regex, '<strong class="text-lg font-bold text-blue-600">$1</strong>');
              };
              
              return (
                <div
                  key={index}
                  className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg relative"
                >
                  {/* Sayfa numarası badge'i */}
                  <div className="absolute top-2 right-2">
                    <span className="bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
                      📄 Sayfa {sentenceData.pageNumber}
                    </span>
                  </div>
                  
                  <p 
                    className="text-gray-700 leading-relaxed mb-2 pr-20"
                    dangerouslySetInnerHTML={{ __html: highlightWord(englishSentence, result.word) }}
                  />
                  {turkishTranslation && (
                    <p 
                      className="text-gray-600 text-sm italic leading-relaxed pr-20"
                      dangerouslySetInnerHTML={{ __html: highlightWord(turkishTranslation, result.word) }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Pagination */}
          {result.totalPages > 1 && onPageChange && (
            <div className="mt-6 flex items-center justify-center space-x-2">
              <button
                onClick={() => onPageChange(result.currentPage - 1)}
                disabled={result.currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Önceki
              </button>
              
              <div className="flex space-x-1">
                {Array.from({ length: Math.min(5, result.totalPages) }, (_, i) => {
                  let pageNum;
                  if (result.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (result.currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (result.currentPage >= result.totalPages - 2) {
                    pageNum = result.totalPages - 4 + i;
                  } else {
                    pageNum = result.currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={`px-3 py-2 text-sm font-medium rounded-md ${
                        result.currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => onPageChange(result.currentPage + 1)}
                disabled={result.currentPage === result.totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sonraki →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Example Sentences */}
      {result.exampleSentences.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
            💡 Örnek Cümleler
          </h3>
          <div className="space-y-3">
            {result.exampleSentences.map((sentence, index) => {
              // Cümle ve çeviriyi ayır
              const parts = sentence.split('\n');
              const englishSentence = parts[0];
              const turkishTranslation = parts[1];
              
              // Aranan kelimeyi vurgula
              const highlightWord = (text: string, word: string) => {
                const regex = new RegExp(`\\b(${word})\\b`, 'gi');
                return text.replace(regex, '<strong class="text-lg font-bold text-green-600">$1</strong>');
              };
              
              return (
                <div
                  key={index}
                  className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg"
                >
                  <p 
                    className="text-gray-700 leading-relaxed mb-2"
                    dangerouslySetInnerHTML={{ __html: highlightWord(englishSentence, result.word) }}
                  />
                  {turkishTranslation && (
                    <p 
                      className="text-gray-600 text-sm italic leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: highlightWord(turkishTranslation, result.word) }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {result.bookSentences.length === 0 && result.exampleSentences.length === 0 && (
        <div className="text-center text-gray-500 py-8">
          <div className="text-4xl mb-4">😔</div>
          <p>Bu kelime için cümle bulunamadı.</p>
        </div>
      )}
    </div>
  );
}
