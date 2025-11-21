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
import { useLearningContext } from '@/context/LearningContext';
import { getNotebookWords } from '@/lib/supabase/saved-words';
import { getBookWithSignedUrl } from '@/lib/supabase/books';
import PDFViewer from './reader/[bookId]/components/PDFViewer';
import TextViewer from './reader/[bookId]/components/TextViewer';
import ReaderToolbar from './reader/[bookId]/components/ReaderToolbar';
import SearchOverlay from './reader/[bookId]/components/SearchOverlay';
import PageNavigation from './reader/[bookId]/components/PageNavigation';

// Helper: BookData → Book conversion
function convertBookDataToBook(bookData: BookData, signedUrl?: string): Book | null {
  if (!bookData.id) {
    return null;
  }
  
  return {
    id: bookData.id,
    user_id: bookData.userId || null, // Default kitaplar için userId NULL olabilir
    title: bookData.title,
    text: bookData.text,
    pdf_url: signedUrl || bookData.pdf_url || null,
    pdf_storage_path: bookData.pdf_storage_path || null,
    file_size_bytes: bookData.file_size_bytes || null,
    uploaded_at: bookData.uploadedAt
  };
}

export default function Home() {
  const { sourceLanguage, targetLanguage } = useLearningContext();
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
          } catch {
          }
        }
      } else {
        // For non-authenticated users, check localStorage for book
        const savedBook = clientStorage.getBook();
        if (savedBook) {
          setBookData(savedBook);
        }
      }
      
      // Load cache information
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
    };
    
    loadData();
  }, [isClient, user, savedWords.length]);

  const handleBookUploaded = async (book: BookData) => {
    // UploadSection already saves to Supabase, just update state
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
      } catch {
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
    setBooksRefreshTrigger(prev => {
      const newValue = prev + 1;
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
    // Default kitaplar için de signed URL oluştur (user.id gerekli)
    if (book.id) {
      if (book.pdf_storage_path && user) {
        // Get fresh signed URL from storage path (user.id gerekli)
        try {
          const bookWithSignedUrl = await getBookWithSignedUrl(book.id, user.id);
          if (bookWithSignedUrl && bookWithSignedUrl.pdf_url) {
            const convertedBook = convertBookDataToBook(book, bookWithSignedUrl.pdf_url);
            if (convertedBook) {
              finalBook = convertedBook;
            }
          }
        } catch {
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

  // Handler for "Show in Book" button - sets page and highlight in main page PDF viewer
  const handleShowInBook = useCallback((pageNumber: number, word: string) => {
    if (!book) return;
    
    // Update page
    setReaderState(prev => ({
      ...prev,
      currentPage: pageNumber,
      searchTerm: word // Set word to searchTerm (for highlighting)
    }));
    
    // Scroll to PDF viewer (with a short delay for page to load)
    setTimeout(() => {
      const pdfViewerElement = document.querySelector('[data-pdf-viewer]');
      if (pdfViewerElement) {
        pdfViewerElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        // Fallback: Find ReaderToolbar and scroll
        const toolbarElement = document.querySelector('[data-reader-toolbar]');
        if (toolbarElement) {
          toolbarElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 300);
  }, [book]);

  const handleError = useCallback(() => {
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
      alert('Please upload a book first.');
      return;
    }

    setIsWordSearching(true);
    setIsSearching(true);
    
    try {
      // Find sentences in the book first (always required - for pagination)
      const allSentences = findSentencesWithWord(book.text, word);
      setAllBookSentences(allSentences);
      
      // Check cache first
      const cachedResult = clientStorage.getSearchResult(word);
      if (cachedResult) {
        // If result comes from cache, allBookSentences is already set
        // Update totalPages from cache (because allSentences contains the real count)
        const totalPages = Math.ceil(allSentences.length / sentencesPerPage);
        const initialPage = cachedResult.currentPage || 1;
        
        // Cache bookSentences may only belong to one page
        // If current page equals cached page, use cached sentences
        // Otherwise, translate sentences for current page
        let bookSentencesToUse = cachedResult.bookSentences;
        if (initialPage !== 1 || bookSentencesToUse.length === 0) {
          // Cached sentences belong to a different page or are empty, translate current page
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
                const result = await translateWithGoogle(sentenceData.sentence, targetLanguage, sourceLanguage);
                const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
                
                setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
                
                bookSentencesWithTranslation.push({
                  sentence: combinedSentence,
                  pageNumber: sentenceData.pageNumber
                });
              } catch {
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
      
      // FIRST check database - if word exists, get definitions and AI sentences from there
      const { getWordByWordAndLang } = await import('@/lib/supabase/words');
      
      let translation: string;
      let wordDefinitions: WordDefinition[] = [];
      let exampleSentences: string[] = [];
      
      const existingWord = await getWordByWordAndLang(
        word,
        sourceLanguage,
        targetLanguage
      );
      
      if (existingWord) {
        // Word exists in database - get definitions and AI sentences from there
        translation = existingWord.translation;
        wordDefinitions = existingWord.allDefinitions || [];
        exampleSentences = existingWord.aiExampleSentences || [];
      } else {
        // Word not in database - fetch from API
        
        // Get translation
        const wordLower = word.toLowerCase();
        const mockData = mockWordData[wordLower];
        
        if (mockData?.translation) {
          translation = mockData.translation;
        } else {
          try {
            const result = await translateWithGoogle(word, targetLanguage, sourceLanguage);
            translation = result.translatedText;
            } catch {
              translation = `${word}: translation not found`;
            }
        }
        
        // Get word definitions
        try {
          const wordDetails = await getWordDefinitions(word, sourceLanguage, targetLanguage);
          wordDefinitions = wordDetails.definitions.map((def, index) => ({
            ...def,
            translation: wordDetails.translations[index]
          }));
        } catch {
          wordDefinitions = [];
        }
        
        // Generate AI sentences if not available (only if not in database)
        if (mockExamples[wordLower]) {
          exampleSentences = mockExamples[wordLower];
        } else {
          try {
            const result = await generateExamples(word, 3, undefined, sourceLanguage, targetLanguage);
            exampleSentences = result.examples;
          } catch {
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
            const result = await translateWithGoogle(sentenceData.sentence, targetLanguage, sourceLanguage);
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
            
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            });
          } catch {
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
      
      // Update cache information
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
    } catch {
      alert('An error occurred during search.');
    } finally {
      setIsWordSearching(false);
      setIsSearching(false);
    }
  }, [book, translationCache, sourceLanguage, targetLanguage]);

  const handleClearAllCache = () => {
    if (confirm('Are you sure you want to clear all cache? This action cannot be undone.')) {
      clientStorage.clearAllCache();
      setSearchResult(null);
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
      alert('All cache cleared! Words will now be fetched from the API again.');
    }
  };

  const handleClearWordCache = (word: string) => {
    if (confirm(`Are you sure you want to clear the cache for "${word}"?`)) {
      clientStorage.clearWordCache(word);
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
      alert(`Cache for "${word}" has been cleared!`);
    }
  };

  // Word search page change handler
  const handleWordPageChange = useCallback(async (newPage: number) => {
    if (!book || !book.text || !wordSearchResult || newPage < 1) {
      return;
    }

    // If allBookSentences is empty, find again (may have come from cache)
    let sentencesToUse = allBookSentences;
    if (sentencesToUse.length === 0 && wordSearchResult.word) {
      sentencesToUse = findSentencesWithWord(book.text, wordSearchResult.word);
      setAllBookSentences(sentencesToUse);
    }

    // Total pages'i kontrol et
    const calculatedTotalPages = Math.ceil(sentencesToUse.length / sentencesPerPage);
    if (newPage > calculatedTotalPages) {
      return;
    }

    try {
      const startIndex = (newPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = sentencesToUse.slice(startIndex, endIndex);
      
      // If slice is empty, log error
      if (currentPageSentences.length === 0) {
        // Empty slice, skip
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
            const result = await translateWithGoogle(sentenceData.sentence, targetLanguage, sourceLanguage);
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`;
            
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText));
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            });
          } catch {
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
    } catch {
    }
  }, [book, wordSearchResult, allBookSentences, translationCache, sentencesPerPage, sourceLanguage, targetLanguage]);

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

      <main className="max-w-6xl mx-auto px-3 py-4 md:px-4 md:py-6 lg:py-8">
        <div className="space-y-4 md:space-y-6">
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
              {/* ReaderToolbar */}
              <div className="-mx-3 px-3 md:-mx-4 md:px-4" data-reader-toolbar>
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
                  savedWords={savedWords.filter(w => w.bookTitle === book.title)}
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

              {/* Page Navigation */}
              {readerState.totalPages > 0 && (
                <div className="z-40 -mx-3 px-3 md:-mx-4 md:px-4" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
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
                        getNotebookWords(user.id).then(setSavedWords).catch(() => {});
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
                  getNotebookWords(user.id).then(setSavedWords).catch(() => {});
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
