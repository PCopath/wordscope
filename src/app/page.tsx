'use client';

import { useState, useEffect } from 'react';
import UploadBook from '@/components/UploadBook';
import WordSearch from '@/components/WordSearch';
import WordResults from '@/components/WordResults';
import { BookData, SearchResult, WordDefinition } from '@/types';
import { findSentencesWithWord, translateToTurkish, getExampleSentences } from '@/lib/pdf';
import { clientStorage, mockWordData, mockExamples } from '@/lib/db';
import { getWordDefinitions } from '@/lib/api';

export default function Home() {
  const [bookData, setBookData] = useState<BookData | null>(null);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [cacheInfo, setCacheInfo] = useState({ totalCachedWords: 0, cachedWords: [] as string[] });
  const [allBookSentences, setAllBookSentences] = useState<{ sentence: string; pageNumber: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const sentencesPerPage = 10;

  // Load book from localStorage on component mount
  useEffect(() => {
    const savedBook = clientStorage.getBook();
    if (savedBook) {
      setBookData(savedBook);
    }
    
    // Cache bilgilerini yükle
    const info = clientStorage.getCacheInfo();
    setCacheInfo(info);
  }, []);

  const handleBookUploaded = (book: BookData) => {
    setBookData(book);
  };

  const handleWordSearch = async (word: string) => {
    if (!bookData) {
      alert('Lütfen önce bir kitap yükleyin.');
      return;
    }

    setIsSearching(true);
    
    try {
      // Check cache first
      const cachedResult = clientStorage.getSearchResult(word);
      if (cachedResult) {
        setSearchResult(cachedResult);
        setIsSearching(false);
        return;
      }

      // Find sentences in the book
      const allSentences = findSentencesWithWord(bookData.text, word);
      setAllBookSentences(allSentences);
      setCurrentPage(1); // Reset to first page
      
      // Count word occurrences in the book
      const wordCount = (bookData.text.toLowerCase().match(new RegExp(`\\b${word.toLowerCase()}\\b`, 'g')) || []).length;
      
      // Get translation and examples
      const wordLower = word.toLowerCase();
      const mockData = mockWordData[wordLower];
      
      // Try to get translation from API or mock data
      let translation: string;
      if (mockData?.translation) {
        translation = mockData.translation;
      } else {
        translation = await translateToTurkish(word);
      }
      
      // Get detailed word definitions from Free Dictionary API
      let wordDefinitions: WordDefinition[] = [];
      try {
        console.log(`🔍 "${word}" kelimesi için detaylı tanımlar alınıyor...`);
        const wordDetails = await getWordDefinitions(word);
        wordDefinitions = wordDetails.definitions.map((def, index) => ({
          ...def,
          translation: wordDetails.translations[index]
        }));
        console.log(`✅ ${wordDefinitions.length} adet tanım alındı`);
      } catch (error) {
        console.error('❌ Kelime tanımları alınamadı:', error);
        // Hata durumunda boş array kullan
        wordDefinitions = [];
      }
      
      // Translate book sentences to Turkish (only current page)
      const startIndex = (currentPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = allSentences.slice(startIndex, endIndex);
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = [];
      for (const sentenceData of currentPageSentences) {
        try {
          console.log(`🔄 Kitap cümlesi çevriliyor: ${sentenceData.sentence}`);
          const sentenceTranslation = await translateToTurkish(sentenceData.sentence);
          const combinedSentence = `${sentenceData.sentence}\n${sentenceTranslation}`;
          bookSentencesWithTranslation.push({
            sentence: combinedSentence,
            pageNumber: sentenceData.pageNumber
          });
          console.log(`✅ Kitap cümlesi çeviri tamamlandı: ${sentenceTranslation}`);
        } catch (error) {
          console.error(`❌ Kitap cümlesi çeviri hatası:`, error);
          // Çeviri başarısız olursa sadece İngilizce cümleyi ekle
          bookSentencesWithTranslation.push({
            sentence: sentenceData.sentence,
            pageNumber: sentenceData.pageNumber
          });
        }
      }
      
      // Try to get example sentences from API or mock data
      let exampleSentences: string[];
      if (mockExamples[wordLower]) {
        exampleSentences = mockExamples[wordLower];
      } else {
        exampleSentences = await getExampleSentences(word, 3);
      }

      const totalPages = Math.ceil(allSentences.length / sentencesPerPage);
      
      const result: SearchResult = {
        word,
        translation,
        definitions: wordDefinitions,
        bookSentences: bookSentencesWithTranslation,
        exampleSentences,
        wordCount,
        currentPage,
        totalPages,
        sentencesPerPage
      };

      // Cache the result
      clientStorage.saveSearchResult(word, result);
      setSearchResult(result);
      
      // Cache bilgilerini güncelle
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
    } catch (error) {
      console.error('Search error:', error);
      alert('Arama sırasında bir hata oluştu.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearAllCache = () => {
    if (confirm('Tüm cache\'i temizlemek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
      clientStorage.clearAllCache();
      setSearchResult(null);
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
      alert('Tüm cache temizlendi! Artık kelimeler tekrar API\'den çekilecek.');
    }
  };

  const handleClearWordCache = (word: string) => {
    if (confirm(`"${word}" kelimesinin cache\'ini temizlemek istediğinizden emin misiniz?`)) {
      clientStorage.clearWordCache(word);
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
      alert(`"${word}" kelimesinin cache'i temizlendi!`);
    }
  };

  const handlePageChange = async (newPage: number) => {
    if (!bookData || !searchResult || newPage < 1 || newPage > searchResult.totalPages) {
      return;
    }

    setCurrentPage(newPage);
    setIsSearching(true);

    try {
      // Translate sentences for new page
      const startIndex = (newPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = allBookSentences.slice(startIndex, endIndex);
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = [];
      for (const sentenceData of currentPageSentences) {
        try {
          console.log(`🔄 Sayfa ${newPage} cümlesi çevriliyor: ${sentenceData.sentence}`);
          const sentenceTranslation = await translateToTurkish(sentenceData.sentence);
          const combinedSentence = `${sentenceData.sentence}\n${sentenceTranslation}`;
          bookSentencesWithTranslation.push({
            sentence: combinedSentence,
            pageNumber: sentenceData.pageNumber
          });
        } catch (error) {
          console.error(`❌ Sayfa ${newPage} cümlesi çeviri hatası:`, error);
          bookSentencesWithTranslation.push({
            sentence: sentenceData.sentence,
            pageNumber: sentenceData.pageNumber
          });
        }
      }

      // Update result with new page data
      const updatedResult: SearchResult = {
        ...searchResult,
        currentPage: newPage,
        bookSentences: bookSentencesWithTranslation
      };

      setSearchResult(updatedResult);
    } catch (error) {
      console.error('Sayfa değiştirme hatası:', error);
      alert('Sayfa değiştirilirken bir hata oluştu.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            📘 WordScope
          </h1>
          <p className="text-gray-600 mt-2">
            İngilizce kitaplarınız için akıllı okuma yardımcısı
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Upload Section */}
          <UploadBook onBookUploaded={handleBookUploaded} />
          
          {/* Search Section */}
          {bookData && (
            <WordSearch 
              onSearch={handleWordSearch} 
              isLoading={isSearching}
            />
          )}
          
          {/* Cache Management Section */}
          {cacheInfo.totalCachedWords > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-yellow-800 flex items-center">
                  🗄️ Cache Yönetimi
                </h3>
                <button
                  onClick={handleClearAllCache}
                  className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
                >
                  Tümünü Temizle
                </button>
              </div>
              
              <p className="text-yellow-700 mb-3">
                <strong>{cacheInfo.totalCachedWords}</strong> kelime cache'de saklanıyor. 
                Bu kelimeler tekrar arandığında API'ye istek atılmayacak.
              </p>
              
              <div className="flex flex-wrap gap-2">
                {cacheInfo.cachedWords.map((word, index) => (
                  <div key={index} className="flex items-center bg-white rounded px-3 py-1 border">
                    <span className="text-sm text-gray-700 mr-2">{word}</span>
                    <button
                      onClick={() => handleClearWordCache(word)}
                      className="text-red-500 hover:text-red-700 text-xs"
                      title={`${word} cache'ini temizle`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Results Section */}
          <WordResults 
            result={searchResult} 
            isLoading={isSearching}
            onPageChange={handlePageChange}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <p className="text-center text-gray-500 text-sm">
            WordScope - İngilizce öğrenme yolculuğunuzda yanınızda
          </p>
        </div>
      </footer>
    </div>
  );
}
