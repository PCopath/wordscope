'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { WordSearchProps } from '@/types';
import { SwissButton } from '@/components/swiss';

export default function WordSearch({ onSearch, isLoading = false }: WordSearchProps) {
  const [word, setWord] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (word.trim()) {
      onSearch(word.trim());
    }
  };

  return (
    <div className="bg-white border-4 border-black p-6 md:p-8 mb-6 md:mb-8">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b-4 border-black">
        <div className="w-12 h-12 border-4 border-black flex items-center justify-center">
          <Search className="w-6 h-6" />
        </div>
        <h2 className="swiss-heading-sm">
          SEARCH WORD
        </h2>
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 mb-4">
        <div className="flex-1">
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Type the word you want to search..."
            className="w-full px-4 py-3 min-h-[44px] border-4 border-black bg-white focus:border-accent outline-none transition-all duration-150 text-base swiss-body"
            disabled={isLoading}
          />
        </div>
        <SwissButton
          type="submit"
          variant="primary"
          disabled={!word.trim() || isLoading}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-4 border-white border-t-transparent swiss-spinner mr-2"></div>
              Searching...
            </>
          ) : (
            'Search'
          )}
        </SwissButton>
      </form>
      
      <p className="swiss-body text-sm text-black/60">
        Search for a word to see sentences from the book and their translation.
      </p>
    </div>
  );
}
