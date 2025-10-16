'use client';

import { useState, useEffect } from 'react';
import UploadSection from '@/components/upload/UploadSection';
import SearchBar from '@/components/search/SearchBar';
import { WordDetailCard } from '@/components/word-detail';
import { NotebookPanel, NotebookPanelMobile } from '@/components/notebook';
import { BookSelector } from '@/components/books';
import { Header, Footer, CacheManagement } from './components';
import { BookData, SearchResult, WordDefinition } from '@/types';
import { findSentencesWithWord, cleanPdfText } from '@/lib/pdf';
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
  const sentencesPerPage = 10;
  
  const { user } = useAuth();

  // Client-side rendering kontrolü
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Load book and saved words on component mount
  useEffect(() => {
    if (!isClient) return;
    
    const loadData = async () => {
      if (user) {
        // Load from Supabase for authenticated users
        try {
          const books = await getBooksByUser(user.id);
          if (books.length > 0) {
            const latestBook = books[0];
            setBookData({
              id: latestBook.id,
              userId: latestBook.user_id,
              title: latestBook.title,
              text: latestBook.text,
              uploadedAt: latestBook.uploaded_at
            });
          } else {
            // If no books in Supabase, check localStorage and migrate
            const savedBook = clientStorage.getBook();
            if (savedBook) {
              try {
                const savedBookData = await createBook(user.id, savedBook.title, savedBook.text);
                setBookData({
                  ...savedBook,
                  id: savedBookData.id,
                  userId: savedBookData.user_id
                });
                // Remove from localStorage after successful migration
                clientStorage.clearBook();
              } catch (error) {
                console.error('Error migrating book to Supabase:', error);
                // Fallback to localStorage book without id
                setBookData(savedBook);
              }
            } else {
              // If no books in Supabase and no localStorage book, 
              // keep existing bookData to prevent SearchBar from disappearing
              // Only set to null if bookData is already null
              setBookData(prevBookData => {
                if (prevBookData) {
                  // Keep existing bookData but add user info if missing
                  return {
                    ...prevBookData,
                    userId: user.id
                  };
                }
                return null;
              });
            }
          }
          
          const words = await getNotebookWords(user.id);
          setSavedWords(words);
        } catch (error) {
          console.error('Error loading user data:', error);
        }
      } else {
        // Load from localStorage for non-authenticated users (read-only mode)
        const savedBook = clientStorage.getBook();
        if (savedBook) {
          setBookData(savedBook);
        } else {
          // Only clear bookData if it's not already null
          setBookData(prevBookData => prevBookData || null);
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
      
      // Count word occurrences in the book (use cleaned text)
      const cleanedText = cleanPdfText(bookData.text);
      const wordCount = (cleanedText.toLowerCase().match(new RegExp(`\\b${word.toLowerCase()}\\b`, 'g')) || []).length;
      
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
        const wordDetails = await getWordDefinitions(word);
        wordDefinitions = wordDetails.definitions.map((def, index) => ({
          ...def,
          translation: wordDetails.translations[index]
        }));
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
          const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
          const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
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
          const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
          const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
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
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        <div className="space-y-6">
          <UploadSection onBookUploaded={handleBookUploaded} />
          
          <BookSelector 
            selectedBook={bookData}
            onBookSelect={handleBookSelect}
            onBookUploaded={handleBookUploaded}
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
            onWordSaved={() => {
              // Refresh saved words when a word is saved
              if (user) {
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
