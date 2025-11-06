'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface BookSentencesProps {
  bookSentences: { sentence: string; pageNumber: number }[];
  word: string;
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  bookId?: string; // Kitap ID'si reader'a yönlendirme için
}

export default function BookSentences({ 
  bookSentences, 
  word, 
  currentPage, 
  totalPages, 
  onPageChange,
  bookId
}: BookSentencesProps) {
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleShowInBook = (pageNumber: number) => {
    if (bookId) {
      router.push(`/reader/${bookId}?page=${pageNumber}&highlight=${encodeURIComponent(word)}`);
    }
  };

  if (bookSentences.length === 0) return null;

  const highlightWord = (text: string, word: string) => {
    const regex = new RegExp(`\\b(${word})\\b`, 'gi');
    return text.replace(regex, '<strong class="text-lg font-bold text-primary">$1</strong>');
  };

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center justify-between">
        <span className="flex items-center">
          📖 Kitapta Bulunan Cümleler
        </span>
        <span className="text-sm text-muted-foreground font-normal">
          (Sayfa {currentPage} / {totalPages})
        </span>
      </h3>
      <div className="space-y-3">
        {bookSentences.map((sentenceData, index) => {
          // Cümle ve çeviriyi ayır
          const parts = sentenceData.sentence.split('\n');
          const englishSentence = parts[0];
          const turkishTranslation = parts[1];
          
          return (
            <div
              key={index}
              className="bg-primary/10 dark:bg-primary/20 border-l-4 border-primary p-4 rounded-r-lg relative"
            >
              {/* Sayfa numarası badge'i */}
              <div className="absolute top-2 right-2 flex flex-col gap-2">
                <span className="bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-full">
                  📄 Sayfa {sentenceData.pageNumber}
                </span>
                {bookId && (
                  <button
                    onClick={() => handleShowInBook(sentenceData.pageNumber)}
                    className="bg-success hover:bg-success/90 text-success-foreground text-xs font-medium px-2 py-1 rounded-full transition-colors min-h-[32px] flex items-center justify-center"
                    title="Kitapta göster"
                  >
                    📖 Kitapta Göster
                  </button>
                )}
              </div>
              
              {isClient ? (
                <>
                  <p 
                    className="text-foreground leading-relaxed mb-2 pr-20"
                    dangerouslySetInnerHTML={{ __html: highlightWord(englishSentence, word) }}
                  />
                  {turkishTranslation && (
                    <p 
                      className="text-muted-foreground text-sm italic leading-relaxed pr-20"
                      dangerouslySetInnerHTML={{ __html: highlightWord(turkishTranslation, word) }}
                    />
                  )}
                </>
              ) : (
                <>
                  <p className="text-foreground leading-relaxed mb-2 pr-20">
                    {englishSentence}
                  </p>
                  {turkishTranslation && (
                    <p className="text-muted-foreground text-sm italic leading-relaxed pr-20">
                      {turkishTranslation}
                    </p>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && onPageChange && (
        <div className="mt-6 flex items-center justify-center space-x-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 text-sm font-medium text-muted-foreground bg-card border border-border rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ← Önceki
          </button>
          
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    currentPage === pageNum
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground bg-card border border-border hover:bg-muted'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 text-sm font-medium text-muted-foreground bg-card border border-border rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Sonraki →
          </button>
        </div>
      )}
    </div>
  );
}
