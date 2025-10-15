'use client';

import { useState } from 'react';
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
    <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-4 md:mb-6">
      <h2 className="text-lg md:text-xl font-semibold text-gray-800 mb-4">🔍 Kelime Ara</h2>
      
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3 md:gap-4">
        <div className="flex-1">
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Aramak istediğiniz kelimeyi yazın..."
            className="w-full px-4 py-3 min-h-[44px] border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-base"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={!word.trim() || isLoading}
          className="px-6 py-3 min-h-[44px] bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Aranıyor...
            </div>
          ) : (
            'Ara'
          )}
        </button>
      </form>
      
      <p className="text-sm text-gray-500 mt-3">
        Kitapta geçen cümleleri ve Türkçe çevirisini görmek için bir kelime arayın.
      </p>
    </div>
  );
}
