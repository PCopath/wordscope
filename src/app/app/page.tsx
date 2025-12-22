'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import UploadSection from '@/components/upload/UploadSection';
import { WordDetailCard } from '@/components/word-detail';
import { NotebookPanel, NotebookPanelMobile } from '@/components/notebook';
import { BookSelector } from '@/components/books';
import { Header, Footer, CacheManagement } from '../components';
import { BookData, SearchResult, WordDefinition, SavedWord, ReaderState } from '@/types';
import { Book } from '@/types/supabase';
import { findSentencesWithWord } from '@/lib/pdf';
import { clientStorage, mockWordData, mockExamples } from '@/lib/db';
import { getWordDefinitions, translateWithGoogle, generateExamples } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useLearningContext } from '@/context/LearningContext';
import { getNotebookWords } from '@/lib/supabase/saved-words';
import { getBookWithSignedUrl } from '@/lib/supabase/books';
import PDFViewer from '../reader/[bookId]/components/PDFViewer';
import TextViewer from '../reader/[bookId]/components/TextViewer';
import ReaderToolbar from '../reader/[bookId]/components/ReaderToolbar';
import SearchOverlay from '../reader/[bookId]/components/SearchOverlay';
import PageNavigation from '../reader/[bookId]/components/PageNavigation';
import WordSelectionPopup from '../reader/[bookId]/components/WordSelectionPopup';

// Helper: BookData → Book conversion
function convertBookDataToBook(bookData: BookData, signedUrl?: string): Book | null {
  if (!bookData.id) {
    return null;
  }
  
  return {
    id: bookData.id,
    user_id: bookData.userId || null,
    title: bookData.title,
    text: bookData.text,
    pdf_url: signedUrl || bookData.pdf_url || null,
    pdf_storage_path: bookData.pdf_storage_path || null,
    file_size_bytes: bookData.file_size_bytes || null,
    uploaded_at: bookData.uploadedAt
  };
}

export default function AppPage() {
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

  // Text selection state
  const [selectedText, setSelectedText] = useState<string>('');
  const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null);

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
        if (savedWords.length === 0) {
          try {
            const words = await getNotebookWords(user.id);
            setSavedWords(words);
          } catch {
          }
        }
      } else {
        const savedBook = clientStorage.getBook();
        if (savedBook) {
          setBookData(savedBook);
        }
      }
      
      const info = clientStorage.getCacheInfo();
      setCacheInfo(info);
    };
    
    loadData();
  }, [isClient, user, savedWords.length]);

  const handleBookUploaded = async (book: BookData) => {
    setBookData(book);
    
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
    
    if (!finalBook) {
      finalBook = convertBookDataToBook(book);
    }
    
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
    
    setBooksRefreshTrigger(prev => prev + 1);
  };

  const handleBookSelect = async (book: BookData) => {
    setBookData(book);
    setSearchResult(null);
    setWordSearchResult(null);
    
    let finalBook: Book | null = null;
    
    if (book.id) {
      if (book.pdf_storage_path && user) {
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
        const convertedBook = convertBookDataToBook(book);
        if (convertedBook) {
          finalBook = convertedBook;
        }
      }
    }
    
    if (!finalBook) {
      finalBook = convertBookDataToBook(book);
    }
    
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

  const handleShowInBook = useCallback((pageNumber: number, word: string) => {
    if (!book) return;
    
    setReaderState(prev => ({
      ...prev,
      currentPage: pageNumber,
      searchTerm: word
    }));
    
    setTimeout(() => {
      const pdfViewerElement = document.querySelector('[data-pdf-viewer]');
      if (pdfViewerElement) {
        pdfViewerElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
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

  const handleWordSearch = useCallback(async (word: string) => {
    if (!book || !book.text) {
      alert('Please upload a book first.');
      return;
    }

    setIsWordSearching(true);
    setIsSearching(true);
    
    try {
      const allSentences = findSentencesWithWord(book.text, word);
      setAllBookSentences(allSentences);
      
      const cachedResult = clientStorage.getSearchResult(word);
      if (cachedResult) {
        const totalPages = Math.ceil(allSentences.length / sentencesPerPage);
        const initialPage = cachedResult.currentPage || 1;
        
        let bookSentencesToUse = cachedResult.bookSentences;
        if (initialPage !== 1 || bookSentencesToUse.length === 0) {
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
      
      const wordCount = (book.text.toLowerCase().match(new RegExp(`\\b${word.toLowerCase()}\\b`, 'g')) || []).length;
      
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
        translation = existingWord.translation;
        wordDefinitions = existingWord.allDefinitions || [];
        exampleSentences = existingWord.aiExampleSentences || [];
      } else {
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
        
        try {
          const wordDetails = await getWordDefinitions(word, sourceLanguage, targetLanguage);
          wordDefinitions = wordDetails.definitions.map((def, index) => ({
            ...def,
            translation: wordDetails.translations[index]
          }));
        } catch {
          wordDefinitions = [];
        }
        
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

      clientStorage.saveSearchResult(word, result);
      setWordSearchResult(result);
      setSearchResult(result);
      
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

  const handleWordPageChange = useCallback(async (newPage: number) => {
    if (!book || !book.text || !wordSearchResult || newPage < 1) {
      return;
    }

    let sentencesToUse = allBookSentences;
    if (sentencesToUse.length === 0 && wordSearchResult.word) {
      sentencesToUse = findSentencesWithWord(book.text, wordSearchResult.word);
      setAllBookSentences(sentencesToUse);
    }

    const calculatedTotalPages = Math.ceil(sentencesToUse.length / sentencesPerPage);
    if (newPage > calculatedTotalPages) {
      return;
    }

    try {
      const startIndex = (newPage - 1) * sentencesPerPage;
      const endIndex = startIndex + sentencesPerPage;
      const currentPageSentences = sentencesToUse.slice(startIndex, endIndex);
      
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

  // Handle text selection from viewers
  const handleTextSelect = useCallback((text: string, position: { x: number; y: number }) => {
    // Only show popup for single words or short phrases
    const words = text.trim().split(/\s+/);
    if (words.length <= 3 && text.length <= 50) {
      setSelectedText(text);
      setSelectionPosition(position);
    }
  }, []);

  // Close selection popup
  const handleCloseSelectionPopup = useCallback(() => {
    setSelectedText('');
    setSelectionPosition(null);
    // Clear browser selection
    window.getSelection()?.removeAllRanges();
  }, []);

  // Handle search from selection popup
  const handleSearchFromSelection = useCallback((word: string) => {
    handleCloseSelectionPopup();
    handleWordSearch(word);
  }, [handleCloseSelectionPopup, handleWordSearch]);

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
    <div className="relative min-h-screen bg-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-diagonal opacity-50" />
      
      <div className="relative">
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
          
          {book && (
            <>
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

              <div data-pdf-viewer>
                {readerState.viewMode === 'pdf' && book.pdf_url ? (
                  <PDFViewer
                    book={book}
                    currentPage={readerState.currentPage}
                    searchTerm={readerState.searchTerm}
                    onPageChange={handlePageChange}
                    onDocumentLoad={handleDocumentLoad}
                    onError={handleError}
                    onTextSelect={handleTextSelect}
                  />
                ) : (
                  <TextViewer
                    book={book}
                    currentPage={readerState.currentPage}
                    searchTerm={readerState.searchTerm}
                    onPageChange={handlePageChange}
                    onDocumentLoad={handleDocumentLoad}
                    onTextSelect={handleTextSelect}
                  />
                )}
              </div>

              <SearchOverlay
                searchTerm={readerState.searchTerm}
                currentMatchIndex={readerState.currentMatchIndex}
                totalMatches={readerState.matches.reduce((total, match) => total + match.matchCount, 0)}
                onPreviousMatch={handlePreviousMatch}
                onNextMatch={handleNextMatch}
                onClose={() => handleSearchChange('')}
              />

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

        {bookData && (
          <NotebookPanel 
            onSearchWord={handleWordSearch}
            bookTitle={bookData.title}
          />
        )}

        {bookData && (
          <NotebookPanelMobile
            onSearchWord={handleWordSearch}
            bookTitle={bookData.title}
          />
        )}

        {/* Word Selection Popup */}
        <WordSelectionPopup
          selectedText={selectedText}
          position={selectionPosition}
          onSearch={handleSearchFromSelection}
          onClose={handleCloseSelectionPopup}
          isSearching={isWordSearching}
        />

        <Footer />
      </div>
    </div>
  );
}


