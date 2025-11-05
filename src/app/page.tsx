'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import UploadSection from '@/components/upload/UploadSection';
import { WordDetailCard } from '@/components/word-detail';
import { NotebookPanel, NotebookPanelMobile } from '@/components/notebook';
import { BookSelector } from '@/components/books';
import { Header, Footer, CacheManagement } from './components';
import { BookData, SearchResult, WordDefinition, SavedWord, ReaderState } from '@/types';
import { Book } from '@/types/supabase';
import { findSentencesWithWord } from '@/lib/pdf';
import { clientStorage, mockWordData, mockExamples } from '@/lib/db';
import { getWordDefinitions, translateWithGoogle, generateExamples } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { getNotebookWords } from '@/lib/supabase/saved-words';
import { getBookWithSignedUrl } from '@/lib/supabase/books';
import PDFViewer from '@/app/reader/[bookId]/components/PDFViewer';
import TextViewer from '@/app/reader/[bookId]/components/TextViewer';
import ReaderToolbar from '@/app/reader/[bookId]/components/ReaderToolbar';
import SearchOverlay from '@/app/reader/[bookId]/components/SearchOverlay';
import PageNavigation from '@/app/reader/[bookId]/components/PageNavigation';

// Helper: BookData → Book dönüşümü
function convertBookDataToBook(bookData: BookData, signedUrl?: string): Book | null {
  if (!bookData.id || !bookData.userId) {
    return null;
  }
  
  return {
    id: bookData.id,
    user_id: bookData.userId,
    title: bookData.title,
    text: bookData.text,
    pdf_url: signedUrl || bookData.pdf_url || null,
    pdf_storage_path: bookData.pdf_storage_path || null,
    file_size_bytes: bookData.file_size_bytes || null,
    uploaded_at: bookData.uploadedAt
  };
}

export default function Home() {
  const [bookData, setBookData] = useState<BookData | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  
  // Reader state
  const [readerState, setReaderState] = useState<ReaderState>({
    currentPage: 1,
    totalPages: 0,
    searchTerm: '',
    matches: [],
    currentMatchIndex: 0,
    viewMode: 'pdf'
  });
  
  // Word search state
  const [wordSearchResult, setWordSearchResult] = useState<SearchResult | null>(null);
  const [isWordSearching, setIsWordSearching] = useState(false);
  const [allBookSentences, setAllBookSentences] = useState<{ sentence: string; pageNumber: number }[]>([]);
  const [translationCache, setTranslationCache] = useState<Map<string, string>>(new Map());
  
  // Legacy search result (WordDetailCard için)
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  
  const [cacheInfo, setCacheInfo] = useState({ totalCachedWords: 0, cachedWords: [] as string[] });
  const [isClient, setIsClient] = useState(false);
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [booksRefreshTrigger, setBooksRefreshTrigger] = useState(0);
  const sentencesPerPage = 10;
  const wordDetailCardRef = useRef<HTMLDivElement>(null);
  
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
  }, [isClient, user, savedWords.length]);

  const handleBookUploaded = async (book: BookData) => {
    // UploadSection zaten Supabase'e kaydediyor, sadece state'i güncelle
    setBookData(book);
    
    // Get signed URL if PDF exists
    let finalBook: Book | null = null;
    if (user && book.id && book.pdf_storage_path) {
      try {
        const bookWithSignedUrl = await getBookWithSignedUrl(book.id, user.id);
        if (bookWithSignedUrl) {
          const convertedBook = convertBookDataToBook(book, bookWithSignedUrl.pdf_url || undefined);
          if (convertedBook) {
            finalBook = convertedBook;
          }
        }
      } catch (error) {
        console.error('Error getting signed URL:', error);
      }
    }
    
    // Fallback: use bookData directly
    if (!finalBook) {
      finalBook = convertBookDataToBook(book);
    }
    
    // Set book and update viewMode based on final book's pdf_url
    if (finalBook) {
      setBook(finalBook);
      setReaderState(prev => ({
        ...prev,
        currentPage: 1,
        totalPages: 0,
        searchTerm: '',
        matches: [],
        currentMatchIndex: 0,
        viewMode: finalBook!.pdf_url ? 'pdf' : 'text'
      }));
    }
    
    // BookSelector'ı yenile
    console.log('🔄 refreshTrigger artırılıyor...');
    setBooksRefreshTrigger(prev => {
      const newValue = prev + 1;
      console.log('🔄 refreshTrigger yeni değer:', newValue);
      return newValue;
    });
  };

  const handleBookSelect = async (book: BookData) => {
    setBookData(book);
    // Clear search result when switching books
    setSearchResult(null);
    setWordSearchResult(null);
    
    // Get signed URL if PDF exists
    let finalBook: Book | null = null;
    
    // If pdf_url already exists, use it directly (but it might be expired)
    // If pdf_storage_path exists, get fresh signed URL
    if (user && book.id) {
      if (book.pdf_storage_path) {
        // Get fresh signed URL from storage path
        try {
          const bookWithSignedUrl = await getBookWithSignedUrl(book.id, user.id);
          if (bookWithSignedUrl && bookWithSignedUrl.pdf_url) {
            const convertedBook = convertBookDataToBook(book, bookWithSignedUrl.pdf_url);
            if (convertedBook) {
              finalBook = convertedBook;
            }
          }
        } catch (error) {
          console.error('Error getting signed URL:', error);
        }
      } else if (book.pdf_url) {
        // Use existing pdf_url directly (might be expired but try anyway)
        const convertedBook = convertBookDataToBook(book);
        if (convertedBook) {
          finalBook = convertedBook;
        }
      }
    }
    
    // Fallback: use bookData directly
    if (!finalBook) {
      finalBook = convertBookDataToBook(book);
    }
    
    // Set book and update viewMode based on final book's pdf_url
    if (finalBook) {
      console.log('📖 Setting book:', { 
        id: finalBook.id, 
        title: finalBook.title, 
        hasPdfUrl: !!finalBook.pdf_url,
        pdf_url: finalBook.pdf_url,
        viewMode: finalBook.pdf_url ? 'pdf' : 'text'
      });
      setBook(finalBook);
      setReaderState(prev => ({
        ...prev,
        currentPage: 1,
        totalPages: 0,
        searchTerm: '',
        matches: [],
        currentMatchIndex: 0,
        viewMode: finalBook!.pdf_url ? 'pdf' : 'text'
      }));
    }
  };

  // Reader handlers
  const handlePageChange = useCallback((page: number) => {
    setReaderState(prev => ({
      ...prev,
      currentPage: Math.max(1, Math.min(page, prev.totalPages))
    }));
  }, []);

  const handlePreviousPage = useCallback(() => {
    if (readerState.currentPage > 1) {
      handlePageChange(readerState.currentPage - 1);
    }
  }, [readerState.currentPage, handlePageChange]);

  const handleNextPage = useCallback(() => {
    if (readerState.currentPage < readerState.totalPages) {
      handlePageChange(readerState.currentPage + 1);
    }
  }, [readerState.currentPage, readerState.totalPages, handlePageChange]);

  const handleSearchChange = useCallback((searchTerm: string) => {
    setReaderState(prev => ({
      ...prev,
      searchTerm,
      currentMatchIndex: 0,
      matches: []
    }));
    
    if (!searchTerm.trim()) {
      setWordSearchResult(null);
    }
  }, []);

  const handlePreviousMatch = useCallback(() => {
    setReaderState(prev => ({
      ...prev,
      currentMatchIndex: Math.max(0, prev.currentMatchIndex - 1)
    }));
  }, []);

  const handleNextMatch = useCallback(() => {
    setReaderState(prev => ({
      ...prev,
      currentMatchIndex: Math.min(prev.matches.length - 1, prev.currentMatchIndex + 1)
    }));
  }, []);

  const handleDocumentLoad = useCallback((numPages: number) => {
    setReaderState(prev => ({
      ...prev,
      totalPages: numPages
    }));
  }, []);

  // "Kitapta göster" butonu için handler - ana sayfadaki PDF viewer'da sayfa ve highlight ayarlar
  const handleShowInBook = useCallback((pageNumber: number, word: string) => {
    if (!book) return;
    
    // Sayfayı güncelle
    setReaderState(prev => ({
      ...prev,
      currentPage: pageNumber,
      searchTerm: word // Kelimeyi searchTerm'e ayarla (highlight için)
    }));
    
    // PDF viewer'a scroll yap (kısa bir gecikme ile sayfa yüklensin diye)
    setTimeout(() => {
      const pdfViewerElement = document.querySelector('[data-pdf-viewer]');
      if (pdfViewerElement) {
        pdfViewerElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        // Fallback: ReaderToolbar'ı bul ve scroll yap
        const toolbarElement = document.querySelector('[data-reader-toolbar]');
        if (toolbarElement) {
          toolbarElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 300);
  }, [book]);

  const handleError = useCallback((error: Error) => {
    console.error('Reader error:', error);
    if (readerState.viewMode === 'pdf') {
      setReaderState(prev => ({
        ...prev,
        viewMode: 'text'
      }));
    }
  }, [readerState.viewMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        return;
      }

      if (e.key === 'Escape') {
        handleSearchChange('');
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePreviousPage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextPage();
      }

      if (e.key === 'Enter' && readerState.searchTerm) {
        e.preventDefault();
        if (e.shiftKey) {
          handlePreviousMatch();
        } else {
          handleNextMatch();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handlePreviousPage,
    handleNextPage,
    handleSearchChange,
    handlePreviousMatch,
    handleNextMatch,
    readerState.searchTerm
  ]);

  // Word search handler (updated from ReaderClient)
  const handleWordSearch = useCallback(async (word: string) => {
    if (!book || !book.text) {
      alert('Lütfen önce bir kitap yükleyin.');
      return;
    }

    setIsWordSearching(true);
    setIsSearching(true);
    
    try {
      // Find sentences in the book first (her zaman gerekli - pagination için)
      const allSentences = findSentencesWithWord(book.text, word);
      setAllBookSentences(allSentences);
      
      // Check cache first
      const cachedResult = clientStorage.getSearchResult(word);
      if (cachedResult) {
        // Cache'den gelen sonuç varsa, allBookSentences zaten set edildi
        // Cache'deki totalPages'i güncelle (çünkü allSentences gerçek sayıyı içeriyor)
        const totalPages = Math.ceil(allSentences.length / sentencesPerPage);
        const initialPage = cachedResult.currentPage || 1;
        
        // Cache'deki bookSentences sadece bir sayfaya ait olabilir
        // Eğer mevcut sayfa cache'deki sayfaya eşitse, cache'deki cümleleri kullan
        // Değilse, mevcut sayfaya ait cümleleri çevir
        let bookSentencesToUse = cachedResult.bookSentences;
        if (initialPage !== 1 || bookSentencesToUse.length === 0) {
          // Cache'deki cümleler farklı bir sayfaya ait veya boş, mevcut sayfayı çevir
          const startIndex = (initialPage - 1) * sentencesPerPage;
          const endIndex = startIndex + sentencesPerPage;
          const currentPageSentences = allSentences.slice(startIndex, endIndex);
          
          const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = [];
          
          for (const sentenceData of currentPageSentences) {
            const cacheKey = sentenceData.sentence;
            
            if (translationCache.has(cacheKey)) {
              const cachedTranslation = translationCache.get(cacheKey)!;
              bookSentencesWithTranslation.push({
                sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
                pageNumber: sentenceData.pageNumber
              });
            } else {
              try {
                const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
                const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
                
                setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
                
                bookSentencesWithTranslation.push({
                  sentence: combinedSentence,
                  pageNumber: sentenceData.pageNumber
                });
              } catch (error) {
                console.error('Translation error:', error);
                bookSentencesWithTranslation.push({
                  sentence: sentenceData.sentence,
                  pageNumber: sentenceData.pageNumber
                });
              }
            }
          }
          
          bookSentencesToUse = bookSentencesWithTranslation;
        }
        
        const updatedCachedResult: SearchResult = {
          ...cachedResult,
          currentPage: initialPage,
          totalPages: totalPages,
          bookSentences: bookSentencesToUse
        };
        
        setWordSearchResult(updatedCachedResult);
        setSearchResult(updatedCachedResult);
        setIsWordSearching(false);
        setIsSearching(false);
        return;
      }
      const initialPage = 1;
      
      // Count word occurrences
      const wordCount = (book.text.toLowerCase().match(new RegExp(`\\b${word.toLowerCase()}\\b`, 'g')) || []).length;
      
      // ÖNCE veritabanından kontrol et - eğer kelime varsa tanımları ve AI cümlelerini oradan al
      const { getWordByWordAndLang } = await import('@/lib/supabase/words');
      const { DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE } = await import('@/lib/constants/languages');
      
      let translation: string;
      let wordDefinitions: WordDefinition[] = [];
      let exampleSentences: string[] = [];
      
      const existingWord = await getWordByWordAndLang(
        word,
        DEFAULT_SOURCE_LANGUAGE,
        DEFAULT_TARGET_LANGUAGE
      );
      
      if (existingWord) {
        // Kelime veritabanında var - tanımları ve AI cümlelerini oradan al
        console.log('✅ Kelime veritabanında bulundu, mevcut veriler kullanılıyor:', word);
        translation = existingWord.translation;
        wordDefinitions = existingWord.allDefinitions || [];
        exampleSentences = existingWord.aiExampleSentences || [];
      } else {
        // Kelime veritabanında yok - API'den çek
        console.log('🔍 Kelime veritabanında bulunamadı, API\'den çekiliyor:', word);
        
        // Get translation
        const wordLower = word.toLowerCase();
        const mockData = mockWordData[wordLower];
        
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
        
        // Get word definitions
        try {
          const wordDetails = await getWordDefinitions(word);
          wordDefinitions = wordDetails.definitions.map((def, index) => ({
            ...def,
            translation: wordDetails.translations[index]
          }));
        } catch (error) {
          console.error('Word definitions error:', error);
          wordDefinitions = [];
        }
        
        // AI cümleleri yoksa oluştur (sadece veritabanında yoksa)
        if (mockExamples[wordLower]) {
          exampleSentences = mockExamples[wordLower];
        } else {
          try {
            const result = await generateExamples(word, 3);
            exampleSentences = result.examples;
          } catch (error) {
            console.error('Example sentences error:', error);
            exampleSentences = [];
          }
        }
      }
      
      // Translate book sentences (only current page)
      const startIndex = (initialPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = allSentences.slice(startIndex, endIndex);
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = [];
      
      for (const sentenceData of currentPageSentences) {
        const cacheKey = sentenceData.sentence;
        
        if (translationCache.has(cacheKey)) {
          const cachedTranslation = translationCache.get(cacheKey)!;
          bookSentencesWithTranslation.push({
            sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
            pageNumber: sentenceData.pageNumber
          });
        } else {
          try {
            const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
            
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            });
          } catch (error) {
            console.error('Translation error:', error);
            bookSentencesWithTranslation.push({
              sentence: sentenceData.sentence,
              pageNumber: sentenceData.pageNumber
            });
          }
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
        currentPage: initialPage,
        totalPages,
        sentencesPerPage
      };

      // Cache the result
      clientStorage.saveSearchResult(word, result);
      setWordSearchResult(result);
      setSearchResult(result);
      
      // Cache bilgilerini güncelle
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
    } catch (error) {
      console.error('Search error:', error);
      alert('Arama sırasında bir hata oluştu.');
    } finally {
      setIsWordSearching(false);
      setIsSearching(false);
    }
  }, [book, translationCache]);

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

  // Word search page change handler
  const handleWordPageChange = useCallback(async (newPage: number) => {
    if (!book || !book.text || !wordSearchResult || newPage < 1) {
      return;
    }

    // Eğer allBookSentences boşsa, yeniden bul (cache'den gelmiş olabilir)
    let sentencesToUse = allBookSentences;
    if (sentencesToUse.length === 0 && wordSearchResult.word) {
      sentencesToUse = findSentencesWithWord(book.text, wordSearchResult.word);
      setAllBookSentences(sentencesToUse);
    }

    // Total pages'i kontrol et
    const calculatedTotalPages = Math.ceil(sentencesToUse.length / sentencesPerPage);
    if (newPage > calculatedTotalPages) {
      console.warn(`Sayfa ${newPage} mevcut değil. Toplam sayfa: ${calculatedTotalPages}`);
      return;
    }

    try {
      const startIndex = (newPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = sentencesToUse.slice(startIndex, endIndex);
      
      // Eğer slice boşsa, hata logla
      if (currentPageSentences.length === 0) {
        console.error('Sayfa için cümle bulunamadı:', {
          newPage,
          startIndex,
          endIndex,
          totalSentences: sentencesToUse.length,
          sentencesPerPage,
          calculatedTotalPages
        });
      }
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = [];
      
      for (const sentenceData of currentPageSentences) {
        const cacheKey = sentenceData.sentence;
        
        if (translationCache.has(cacheKey)) {
          const cachedTranslation = translationCache.get(cacheKey)!;
          bookSentencesWithTranslation.push({
            sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
            pageNumber: sentenceData.pageNumber
          });
        } else {
          try {
            const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en');
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
            
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            });
          } catch (error) {
            console.error('Translation error:', error);
            bookSentencesWithTranslation.push({
              sentence: sentenceData.sentence,
              pageNumber: sentenceData.pageNumber
            });
          }
        }
      }

      const updatedResult: SearchResult = {
        ...wordSearchResult,
        currentPage: newPage,
        totalPages: calculatedTotalPages,
        bookSentences: bookSentencesWithTranslation
      };

      setWordSearchResult(updatedResult);
      setSearchResult(updatedResult);
    } catch (error) {
      console.error('Page change error:', error);
    }
  }, [book, wordSearchResult, allBookSentences, translationCache, sentencesPerPage]);

  // WordDetailCard scroll logic
  useEffect(() => {
    if (wordSearchResult && wordDetailCardRef.current && !isWordSearching) {
      setTimeout(() => {
        const element = wordDetailCardRef.current;
        if (element) {
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
          const offset = 120;
          
          window.scrollTo({
            top: elementPosition - offset,
            behavior: 'smooth'
          });
        }
      }, 100);
    }
  }, [wordSearchResult, isWordSearching]);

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
          
          {/* PDF Viewer Section */}
          {book && (
            <>
              {/* ReaderToolbar - Sticky */}
              <div className="sticky top-0 z-40 -mx-4 px-4" data-reader-toolbar>
                <ReaderToolbar
                  book={book}
                  currentPage={readerState.currentPage}
                  totalPages={readerState.totalPages}
                  searchTerm={readerState.searchTerm}
                  onSearchChange={handleSearchChange}
                  onPageChange={handlePageChange}
                  onPreviousPage={handlePreviousPage}
                  onNextPage={handleNextPage}
                  onWordSearch={handleWordSearch}
                  isWordSearching={isWordSearching}
                  hasBookText={!!book.text}
                />
              </div>

              {/* PDF/Text Viewer */}
              <div data-pdf-viewer>
                {readerState.viewMode === 'pdf' && book.pdf_url ? (
                  <PDFViewer
                    book={book}
                    currentPage={readerState.currentPage}
                    searchTerm={readerState.searchTerm}
                    onPageChange={handlePageChange}
                    onDocumentLoad={handleDocumentLoad}
                    onError={handleError}
                  />
                ) : (
                  <TextViewer
                    book={book}
                    currentPage={readerState.currentPage}
                    searchTerm={readerState.searchTerm}
                    onPageChange={handlePageChange}
                    onDocumentLoad={handleDocumentLoad}
                  />
                )}
              </div>

              {/* Search Overlay */}
              <SearchOverlay
                searchTerm={readerState.searchTerm}
                currentMatchIndex={readerState.currentMatchIndex}
                totalMatches={readerState.matches.reduce((total, match) => total + match.matchCount, 0)}
                onPreviousMatch={handlePreviousMatch}
                onNextMatch={handleNextMatch}
                onClose={() => handleSearchChange('')}
              />

              {/* Page Navigation - Sticky Bottom */}
              {readerState.totalPages > 0 && (
                <div className="sticky bottom-0 z-40 -mx-4 px-4">
                  <PageNavigation
                    currentPage={readerState.currentPage}
                    totalPages={readerState.totalPages}
                    onPageChange={handlePageChange}
                    onPreviousPage={handlePreviousPage}
                    onNextPage={handleNextPage}
                  />
                </div>
              )}

              {/* Word Detail Card */}
              {wordSearchResult && (
                <div ref={wordDetailCardRef}>
                  <WordDetailCard 
                    result={wordSearchResult} 
                    isLoading={isWordSearching}
                    onPageChange={handleWordPageChange}
                    bookTitle={book.title}
                    bookId={book.id}
                    onShowInBook={handleShowInBook}
                    onWordSaved={(newWord) => {
                      if (newWord) {
                        setSavedWords(prev => [...prev, newWord]);
                      } else if (user) {
                        getNotebookWords(user.id).then(setSavedWords).catch(console.error);
                      }
                    }}
                  />
                </div>
              )}
            </>
          )}
          
          {/* Legacy WordDetailCard for non-PDF books */}
          {!book && searchResult && (
            <WordDetailCard 
              result={searchResult} 
              isLoading={isSearching}
              onPageChange={handleWordPageChange}
              bookTitle={bookData?.title || 'Unknown Book'}
              bookId={bookData?.id}
              onWordSaved={(newWord) => {
                if (newWord) {
                  setSavedWords(prev => [...prev, newWord]);
                } else if (user) {
                  getNotebookWords(user.id).then(setSavedWords).catch(console.error);
                }
              }}
            />
          )}
          
          {isClient && cacheInfo.totalCachedWords > 0 && (
            <CacheManagement
              totalCachedWords={cacheInfo.totalCachedWords}
              cachedWords={cacheInfo.cachedWords}
              onClearAllCache={handleClearAllCache}
              onClearWordCache={handleClearWordCache}
            />
          )}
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
