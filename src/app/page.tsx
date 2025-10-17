'use client';

import { useState, useEffect } from 'react';
import UploadSection from '@/components/upload/UploadSection';
import SearchBar from '@/components/search/SearchBar';
import { WordDetailCard } from '@/components/word-detail';
import { NotebookPanel, NotebookPanelMobile } from '@/components/notebook';
import { BookSelector } from '@/components/books';
import { Header, Footer, CacheManagement } from './components';
import { BookData, SearchResult, WordDefinition } from '@/types';
import { findSentencesWithWord } from '@/lib/pdf';
import { clientStorage, mockWordData, mockExamples } from '@/lib/db';
import { getWordDefinitions, translateWithGoogle, generateExamplesWithHuggingFace } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { createBook, getBooksByUser } from '@/lib/supabase/books';
import { saveWordToNotebook, getNotebookWords } from '@/lib/supabase/saved-words';

export default function Home() {
  const [bookData, setBookData] = useState<BookData | null>(null);
  
  // Debug: bookData değişimlerini takip et
  useEffect(() => {
    console.log('📚 bookData state değişti:', bookData);
  }, [bookData]);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [cacheInfo, setCacheInfo] = useState({ totalCachedWords: 0, cachedWords: [] as string[] });
  const [allBookSentences, setAllBookSentences] = useState<{ sentence: string; pageNumber: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isClient, setIsClient] = useState(false);
  const [savedWords, setSavedWords] = useState<any[]>([]);
  const [booksRefreshTrigger, setBooksRefreshTrigger] = useState(0);
  const [translationCache, setTranslationCache] = useState<Map<string, string>>(new Map());
  const sentencesPerPage = 10;
  
  const { user } = useAuth();

  // Client-side rendering kontrolü
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Load saved words and cache info on component mount
  useEffect(() => {
    if (!isClient) return;
    
    const loadData = async () => {
      if (user) {
        // Load saved words from Supabase only if not already loaded
        if (savedWords.length === 0) {
          try {
            const words = await getNotebookWords(user.id);
            setSavedWords(words);
          } catch (error) {
            console.error('Error loading saved words:', error);
          }
        }
      } else {
        // For non-authenticated users, check localStorage for book
        const savedBook = clientStorage.getBook();
        if (savedBook) {
          setBookData(savedBook);
        }
      }
      
      // Cache bilgilerini yükle
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
    };
    
    loadData();
  }, [isClient, user]);

  const handleBookUploaded = async (book: BookData) => {
    console.log('📚 Kitap yüklendi:', book.title);
    
    if (user) {
      // Save to Supabase for authenticated users
      try {
        const savedBook = await createBook(user.id, book.title, book.text);
        const updatedBook = {
          ...book,
          id: savedBook.id,
          userId: savedBook.user_id
        };
        console.log('✅ Kitap Supabase\'e kaydedildi:', updatedBook);
        setBookData(updatedBook);
        // BookSelector'ı yenile
        console.log('🔄 refreshTrigger artırılıyor...');
        setBooksRefreshTrigger(prev => {
          const newValue = prev + 1;
          console.log('🔄 refreshTrigger yeni değer:', newValue);
          return newValue;
        });
      } catch (error) {
        console.error('❌ Error saving book:', error);
        alert('Kitap kaydedilirken bir hata oluştu.');
        // Fallback: still set the book data locally
        setBookData(book);
      }
    } else {
      // Save to localStorage for non-authenticated users (temporary)
      clientStorage.saveBook(book);
      console.log('✅ Kitap localStorage\'a kaydedildi:', book);
      setBookData(book);
    }
  };

  const handleBookSelect = (book: BookData) => {
    console.log('📚 Kitap seçildi:', book.title);
    setBookData(book);
    // Clear search result when switching books
    setSearchResult(null);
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
        try {
          const result = await translateWithGoogle(word, 'tr', 'en');
          translation = result.translatedText;
        } catch (error) {
          console.error('Translation error:', error);
          translation = `${word}: çeviri bulunamadı`;
        }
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
      
      // Cache'den kontrol et ve sadece gerekli cümleleri çevir
      for (const sentenceData of currentPageSentences) {
        const cacheKey = sentenceData.sentence;
        
        if (translationCache.has(cacheKey)) {
          // Cache'den al
          const cachedTranslation = translationCache.get(cacheKey)!;
          bookSentencesWithTranslation.push({
            sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
            pageNumber: sentenceData.pageNumber
          });
        } else {
          // Yeni çeviri yap ve cache'e ekle
          try {
            console.log(`🔄 Kitap cümlesi çevriliyor: ${sentenceData.sentence}`);
            const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
            
            // Cache'e ekle
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            });
            console.log(`✅ Kitap cümlesi çeviri tamamlandı: ${result.translatedText}`);
          } catch (error) {
            console.error(`❌ Kitap cümlesi çeviri hatası:`, error);
            // Çeviri başarısız olursa sadece İngilizce cümleyi ekle
            bookSentencesWithTranslation.push({
              sentence: sentenceData.sentence,
              pageNumber: sentenceData.pageNumber
            });
          }
        }
      }
      
      // Try to get example sentences from API or mock data
      let exampleSentences: string[];
      if (mockExamples[wordLower]) {
        exampleSentences = mockExamples[wordLower];
      } else {
        try {
          const result = await generateExamplesWithHuggingFace(word, 3);
          exampleSentences = result.examples;
        } catch (error) {
          console.error('Example sentences error:', error);
          exampleSentences = [];
        }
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
    // Loading state gösterme - sadece sayfa değişikliği için

    try {
      // Translate sentences for new page
      const startIndex = (newPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = allBookSentences.slice(startIndex, endIndex);
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = [];
      
      // Cache'den kontrol et ve sadece gerekli cümleleri çevir
      for (const sentenceData of currentPageSentences) {
        const cacheKey = sentenceData.sentence;
        
        if (translationCache.has(cacheKey)) {
          // Cache'den al
          const cachedTranslation = translationCache.get(cacheKey)!;
          bookSentencesWithTranslation.push({
            sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
            pageNumber: sentenceData.pageNumber
          });
        } else {
          // Yeni çeviri yap ve cache'e ekle
          try {
            console.log(`🔄 Sayfa ${newPage} cümlesi çevriliyor: ${sentenceData.sentence}`);
            const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
            
            // Cache'e ekle
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
            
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
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        <div className="space-y-6">
          <UploadSection onBookUploaded={handleBookUploaded} />
          
          <BookSelector 
            selectedBook={bookData}
            onBookSelect={handleBookSelect}
            onBookUploaded={handleBookUploaded}
            refreshTrigger={booksRefreshTrigger}
          />
          
          <SearchBar 
            onSearch={handleWordSearch} 
            isLoading={isSearching}
            disabled={!bookData}
            selectedBookTitle={bookData?.title}
          />
          
          {isClient && cacheInfo.totalCachedWords > 0 && (
            <CacheManagement
              totalCachedWords={cacheInfo.totalCachedWords}
              cachedWords={cacheInfo.cachedWords}
              onClearAllCache={handleClearAllCache}
              onClearWordCache={handleClearWordCache}
            />
          )}
          
          <WordDetailCard 
            result={searchResult} 
            isLoading={isSearching}
            onPageChange={handlePageChange}
            bookTitle={bookData?.title || 'Unknown Book'}
            bookId={bookData?.id}
            onWordSaved={(newWord) => {
              // Add new word to saved words list instead of reloading all
              if (newWord) {
                setSavedWords(prev => [...prev, newWord]);
              } else if (user) {
                // Fallback: reload all words if newWord is not provided
                getNotebookWords(user.id).then(setSavedWords).catch(console.error);
              }
            }}
          />
        </div>
      </main>

      {/* Notebook Panel - Desktop */}
      {bookData && (
        <NotebookPanel 
          onSearchWord={handleWordSearch}
          bookTitle={bookData.title}
        />
      )}

      {/* Notebook Panel - Mobile */}
      {bookData && (
        <NotebookPanelMobile 
          onSearchWord={handleWordSearch}
          bookTitle={bookData.title}
        />
      )}

      <Footer />
    </div>
  );
}
