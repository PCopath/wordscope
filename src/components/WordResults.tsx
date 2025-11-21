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
      <div className="bg-card rounded-lg shadow-md border border-border p-6">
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
      <div className="bg-card rounded-lg shadow-md border border-border p-6">
          <div className="text-center text-muted-foreground">
          <div className="flex justify-center mb-4">
            <Search className="w-16 h-16 text-muted-foreground" />
          </div>
          <p>Search for a word to see results here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <WordHeader 
          word={result.word} 
          wordCount={result.wordCount} 
          translation={result.translation} 
        />
        
        <div className="flex items-start gap-6">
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
        <div className="text-center text-muted-foreground py-8">
          <div className="flex justify-center mb-4">
            <Frown className="w-16 h-16 text-muted-foreground" />
          </div>
          <p>No sentences found for this word.</p>
        </div>
      )}
    </div>
  );
}
