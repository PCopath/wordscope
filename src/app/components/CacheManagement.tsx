'use client';

// import { clientStorage } from '@/lib/db';

interface CacheManagementProps {
  totalCachedWords: number;
  cachedWords: string[];
  onClearAllCache: () => void;
  onClearWordCache: (word: string) => void;
}

export default function CacheManagement({ 
  totalCachedWords, 
  cachedWords, 
  onClearAllCache, 
  onClearWordCache 
}: CacheManagementProps) {
  if (totalCachedWords === 0) return null;

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-yellow-800 flex items-center">
          🗄️ Cache Yönetimi
        </h3>
        <button
          onClick={onClearAllCache}
          className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
        >
          Tümünü Temizle
        </button>
      </div>
      
      <p className="text-yellow-700 mb-3">
        <strong>{totalCachedWords}</strong> kelime cache&apos;de saklanıyor. 
        Bu kelimeler tekrar arandığında API&apos;ye istek atılmayacak.
      </p>
      
      <div className="flex flex-wrap gap-2">
        {cachedWords.map((word, index) => (
          <div key={index} className="flex items-center bg-white rounded px-3 py-1 border">
            <span className="text-sm text-gray-700 mr-2">{word}</span>
            <button
              onClick={() => onClearWordCache(word)}
              className="text-red-500 hover:text-red-700 text-xs"
              title={`${word} cache'ini temizle`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
