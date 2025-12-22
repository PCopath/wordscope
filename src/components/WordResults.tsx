'use client';

import { Search, Frown } from 'lucide-react';
import { WordResultsProps } from '@/types';
import { WordHeader, WordDefinitions, BookSentences, ExampleSentences } from './WordResults/index';

interface WordResultsWithPaginationProps extends WordResultsProps {
  onPageChange?: (page: number) => void;
  bookId?: string; // Kitap ID'si reader'a yönlendirme için
}

export default function WordResults({ result, isLoading = false, onPageChange, bookId }: WordResultsWithPaginationProps) {
  if (isLoading) {
    return (
      <div className="bg-white border-4 border-black p-6 md:p-8">
        <div className="space-y-4">
          <div className="h-8 bg-muted w-1/4 swiss-skeleton"></div>
          <div className="space-y-3">
            <div className="h-4 bg-muted swiss-skeleton"></div>
            <div className="h-4 bg-muted w-5/6 swiss-skeleton"></div>
            <div className="h-4 bg-muted w-4/6 swiss-skeleton"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-white border-4 border-black p-6 md:p-8">
        <div className="text-center py-12">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 border-4 border-black flex items-center justify-center">
              <Search className="w-8 h-8" />
            </div>
          </div>
          <p className="swiss-body text-black/60">Search for a word to see results here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-4 border-black p-6 md:p-8">
      <div className="mb-8">
        <WordHeader 
          word={result.word} 
          wordCount={result.wordCount} 
          translation={result.translation} 
        />
        
        <div className="flex items-start gap-6 mt-6">
          <div className="flex-shrink-0"></div>
          <WordDefinitions definitions={result.definitions} />
        </div>
      </div>

      <BookSentences
        bookSentences={result.bookSentences}
        word={result.word}
        currentPage={result.currentPage}
        totalPages={result.totalPages}
        onPageChange={onPageChange}
        bookId={bookId}
      />

      <ExampleSentences
        exampleSentences={result.exampleSentences}
        word={result.word}
      />

      {result.bookSentences.length === 0 && result.exampleSentences.length === 0 && (
        <div className="text-center py-12 border-t-4 border-black mt-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 border-4 border-black flex items-center justify-center">
              <Frown className="w-8 h-8" />
            </div>
          </div>
          <p className="swiss-body text-black/60">No sentences found for this word.</p>
        </div>
      )}
    </div>
  );
}
