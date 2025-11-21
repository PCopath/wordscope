'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { WordSearchProps } from '@/types';

export default function WordSearch({ onSearch, isLoading = false }: WordSearchProps) {
  const [word, setWord] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (word.trim()) {
      onSearch(word.trim());
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-4 md:p-6 mb-4 md:mb-6">
      <h2 className="text-lg md:text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <Search className="w-5 h-5 text-primary" />
        Search Word
      </h2>
      
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 md:gap-4">
        <div className="flex-1">
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Type the word you want to search..."
            className="w-full px-4 py-3 min-h-[44px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-base"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={!word.trim() || isLoading}
          className="px-6 py-3 min-h-[44px] bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:bg-muted disabled:cursor-not-allowed transition-colors font-medium"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Searching...
            </div>
          ) : (
            'Search'
          )}
        </button>
      </form>
      
      <p className="text-sm text-muted-foreground mt-3">
        Search for a word to see sentences from the book and their translation.
      </p>
    </div>
  );
}
