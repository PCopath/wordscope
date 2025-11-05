'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Book } from '@/types/supabase'
import { ReaderState, SearchResult, SavedWord } from '@/types'
import { updateReaderUrl, findSentencesWithWord } from '@/lib/reader-utils'
import { clientStorage, mockWordData, mockExamples } from '@/lib/db'
import { getWordDefinitions, translateWithGoogle, generateExamples, WordDefinition } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { getNotebookWords } from '@/lib/supabase/saved-words'
import ReaderToolbar from './ReaderToolbar'
import PDFViewer from './PDFViewer'
import TextViewer from './TextViewer'
import SearchOverlay from './SearchOverlay'
import PageNavigation from './PageNavigation'
import { WordDetailCard } from '@/components/word-detail'
import { NotebookPanel, NotebookPanelMobile } from '@/components/notebook'

interface ReaderClientProps {
  book: Book
  initialPage: number
  initialHighlight: string
}

export default function ReaderClient({
  book,
  initialPage,
  initialHighlight
}: ReaderClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  
  // Reader state
  const [readerState, setReaderState] = useState<ReaderState>({
    currentPage: initialPage,
    totalPages: 0,
    searchTerm: initialHighlight,
    matches: [],
    currentMatchIndex: 0,
    viewMode: book.pdf_url ? 'pdf' : 'text'
  })

  // Word search state
  const [wordSearchResult, setWordSearchResult] = useState<SearchResult | null>(null)
  const [isWordSearching, setIsWordSearching] = useState(false)
  const [allBookSentences, setAllBookSentences] = useState<{ sentence: string; pageNumber: number }[]>([])
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_currentWordPage, setCurrentWordPage] = useState(1)
  const [translationCache, setTranslationCache] = useState<Map<string, string>>(new Map())
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_savedWords, setSavedWords] = useState<SavedWord[]>([])
  const [isClient, setIsClient] = useState(false)
  const sentencesPerPage = 10
  const wordDetailCardRef = useRef<HTMLDivElement>(null)

  // URL güncelleme
  const updateUrl = useCallback((page?: number, highlight?: string) => {
    const newUrl = updateReaderUrl(window.location.pathname, page, highlight)
    router.replace(newUrl, { scroll: false })
  }, [router])

  // Sayfa değiştirme
  const handlePageChange = useCallback((page: number) => {
    setReaderState(prev => ({
      ...prev,
      currentPage: Math.max(1, Math.min(page, prev.totalPages))
    }))
    updateUrl(page, readerState.searchTerm)
  }, [readerState.searchTerm, updateUrl])

  const handlePreviousPage = useCallback(() => {
    if (readerState.currentPage > 1) {
      handlePageChange(readerState.currentPage - 1)
    }
  }, [readerState.currentPage, handlePageChange])

  const handleNextPage = useCallback(() => {
    if (readerState.currentPage < readerState.totalPages) {
      handlePageChange(readerState.currentPage + 1)
    }
  }, [readerState.currentPage, readerState.totalPages, handlePageChange])

  // Arama
  const handleSearchChange = useCallback((searchTerm: string) => {
    setReaderState(prev => ({
      ...prev,
      searchTerm,
      currentMatchIndex: 0,
      matches: [] // Reset matches, will be updated by viewers
    }))
    updateUrl(readerState.currentPage, searchTerm)
    
    // Eğer arama temizlendiyse, kelime arama sonuçlarını da temizle
    if (!searchTerm.trim()) {
      setWordSearchResult(null)
    }
  }, [readerState.currentPage, updateUrl])

  // Match navigasyonu
  const handlePreviousMatch = useCallback(() => {
    setReaderState(prev => ({
      ...prev,
      currentMatchIndex: Math.max(0, prev.currentMatchIndex - 1)
    }))
  }, [])

  const handleNextMatch = useCallback(() => {
    setReaderState(prev => ({
      ...prev,
      currentMatchIndex: Math.min(prev.matches.length - 1, prev.currentMatchIndex + 1)
    }))
  }, [])

  // Document load
  const handleDocumentLoad = useCallback((numPages: number) => {
    setReaderState(prev => ({
      ...prev,
      totalPages: numPages
    }))
  }, [])

  // Error handling
  const handleError = useCallback((error: Error) => {
    console.error('Reader error:', error)
    // PDF yüklenemezse text viewer'a geç
    if (readerState.viewMode === 'pdf') {
      setReaderState(prev => ({
        ...prev,
        viewMode: 'text'
      }))
    }
  }, [readerState.viewMode])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + F ile arama
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault()
        // Arama toggle logic could be added here
        return
      }

      // Escape ile aramayı kapat
      if (e.key === 'Escape') {
        handleSearchChange('')
        return
      }

      // Ok tuşları ile sayfa navigasyonu
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePreviousPage()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleNextPage()
      }

      // Enter ile sonraki match
      if (e.key === 'Enter' && readerState.searchTerm) {
        e.preventDefault()
        if (e.shiftKey) {
          handlePreviousMatch()
        } else {
          handleNextMatch()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    handlePreviousPage,
    handleNextPage,
    handleSearchChange,
    handlePreviousMatch,
    handleNextMatch,
    readerState.searchTerm
  ])

  // URL parametrelerini senkronize et
  useEffect(() => {
    const page = parseInt(searchParams.get('page') || '1', 10)
    const highlight = searchParams.get('highlight') || ''
    
    if (page !== readerState.currentPage) {
      setReaderState(prev => ({ ...prev, currentPage: page }))
    }
    
    if (highlight !== readerState.searchTerm) {
      setReaderState(prev => ({ ...prev, searchTerm: highlight }))
    }
  }, [searchParams, readerState.currentPage, readerState.searchTerm])

  // Client-side rendering kontrolü
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Load saved words on mount
  useEffect(() => {
    if (!isClient) return
    
    const loadWords = async () => {
      if (user) {
        try {
          const words = await getNotebookWords(user.id)
          const filteredWords = words.filter(word => word.bookTitle === book.title)
          setSavedWords(filteredWords)
        } catch (error) {
          console.error('Error loading saved words:', error)
        }
      } else {
        const words = clientStorage.getBookWords(book.title)
        setSavedWords(words)
      }
    }
    
    loadWords()
  }, [isClient, user, book.title])

  // Kelime arama sonuçları geldiğinde otomatik scroll - WordDetailCard'ın başına
  useEffect(() => {
    if (wordSearchResult && wordDetailCardRef.current && !isWordSearching) {
      // Kısa bir gecikme ile scroll yap (DOM güncellemesi için)
      setTimeout(() => {
        const element = wordDetailCardRef.current
        if (element) {
          // Element'in pozisyonunu al ve toolbar yüksekliğini hesaba kat
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
          const offset = 120 // Toolbar yüksekliği ve biraz boşluk için
          
          window.scrollTo({
            top: elementPosition - offset,
            behavior: 'smooth'
          })
        }
      }, 100)
    }
  }, [wordSearchResult, isWordSearching])

  // Word search handler (same as main page)
  const handleWordSearch = useCallback(async (word: string) => {
    if (!book.text) {
      alert('Kitap metni bulunamadı.')
      return
    }

    setIsWordSearching(true)
    
    try {
      // Check cache first
      const cachedResult = clientStorage.getSearchResult(word)
      if (cachedResult) {
        setWordSearchResult(cachedResult)
        setIsWordSearching(false)
        return
      }

      // Find sentences in the book
      const allSentences = findSentencesWithWord(book.text, word)
      setAllBookSentences(allSentences)
      const initialPage = 1
      setCurrentWordPage(initialPage)
      
      // Count word occurrences
      const wordCount = (book.text.toLowerCase().match(new RegExp(`\\b${word.toLowerCase()}\\b`, 'g')) || []).length
      
      // ÖNCE veritabanından kontrol et - eğer kelime varsa tanımları ve AI cümlelerini oradan al
      const { getWordByWordAndLang } = await import('@/lib/supabase/words')
      const { DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE } = await import('@/lib/constants/languages')
      
      let translation: string
      let wordDefinitions: WordDefinition[] = []
      let exampleSentences: string[] = []
      
      const existingWord = await getWordByWordAndLang(
        word,
        DEFAULT_SOURCE_LANGUAGE,
        DEFAULT_TARGET_LANGUAGE
      )
      
      if (existingWord) {
        // Kelime veritabanında var - tanımları ve AI cümlelerini oradan al
        console.log('✅ Kelime veritabanında bulundu, mevcut veriler kullanılıyor:', word)
        translation = existingWord.translation
        wordDefinitions = existingWord.allDefinitions || []
        exampleSentences = existingWord.aiExampleSentences || []
      } else {
        // Kelime veritabanında yok - API'den çek
        console.log('🔍 Kelime veritabanında bulunamadı, API\'den çekiliyor:', word)
        
        // Get translation
        const wordLower = word.toLowerCase()
        const mockData = mockWordData[wordLower]
        
        if (mockData?.translation) {
          translation = mockData.translation
        } else {
          try {
            const result = await translateWithGoogle(word, 'tr', 'en')
            translation = result.translatedText
          } catch (error) {
            console.error('Translation error:', error)
            translation = `${word}: çeviri bulunamadı`
          }
        }
        
        // Get word definitions
        try {
          const wordDetails = await getWordDefinitions(word)
          wordDefinitions = wordDetails.definitions.map((def, index) => ({
            ...def,
            translation: wordDetails.translations[index]
          }))
        } catch (error) {
          console.error('Word definitions error:', error)
          wordDefinitions = []
        }
        
        // AI cümleleri yoksa oluştur (sadece veritabanında yoksa)
        if (mockExamples[wordLower]) {
          exampleSentences = mockExamples[wordLower]
        } else {
          try {
            const result = await generateExamples(word, 3)
            exampleSentences = result.examples
          } catch (error) {
            console.error('Example sentences error:', error)
            exampleSentences = []
          }
        }
      }
      
      // Translate book sentences (only current page)
      const startIndex = (initialPage - 1) * sentencesPerPage
      const endIndex = startIndex + sentencesPerPage
      const currentPageSentences = allSentences.slice(startIndex, endIndex)
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = []
      
      for (const sentenceData of currentPageSentences) {
        const cacheKey = sentenceData.sentence
        
        if (translationCache.has(cacheKey)) {
          const cachedTranslation = translationCache.get(cacheKey)!
          bookSentencesWithTranslation.push({
            sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
            pageNumber: sentenceData.pageNumber
          })
        } else {
          try {
            const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en')
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`
            
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText))
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            })
          } catch (error) {
            console.error('Translation error:', error)
            bookSentencesWithTranslation.push({
              sentence: sentenceData.sentence,
              pageNumber: sentenceData.pageNumber
            })
          }
        }
      }

      const totalPages = Math.ceil(allSentences.length / sentencesPerPage)
      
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
      }

      // Cache the result
      clientStorage.saveSearchResult(word, result)
      setWordSearchResult(result)
    } catch (error) {
      console.error('Search error:', error)
      alert('Arama sırasında bir hata oluştu.')
    } finally {
      setIsWordSearching(false)
    }
  }, [book.text, translationCache])

  // Word search page change handler
  const handleWordPageChange = useCallback(async (newPage: number) => {
    if (!book.text || !wordSearchResult || newPage < 1 || newPage > wordSearchResult.totalPages) {
      return
    }

    setCurrentWordPage(newPage)

    try {
      const startIndex = (newPage - 1) * sentencesPerPage
      const endIndex = startIndex + sentencesPerPage
      const currentPageSentences = allBookSentences.slice(startIndex, endIndex)
      
      const bookSentencesWithTranslation: { sentence: string; pageNumber: number }[] = []
      
      for (const sentenceData of currentPageSentences) {
        const cacheKey = sentenceData.sentence
        
        if (translationCache.has(cacheKey)) {
          const cachedTranslation = translationCache.get(cacheKey)!
          bookSentencesWithTranslation.push({
            sentence: `${sentenceData.sentence}\n${cachedTranslation}`,
            pageNumber: sentenceData.pageNumber
          })
        } else {
          try {
            const result = await translateWithGoogle(sentenceData.sentence, 'tr', 'en')
            const combinedSentence = `${sentenceData.sentence}\n${result.translatedText}`
            
            setTranslationCache(prev => new Map(prev).set(cacheKey, result.translatedText))
            
            bookSentencesWithTranslation.push({
              sentence: combinedSentence,
              pageNumber: sentenceData.pageNumber
            })
          } catch (error) {
            console.error('Translation error:', error)
            bookSentencesWithTranslation.push({
              sentence: sentenceData.sentence,
              pageNumber: sentenceData.pageNumber
            })
          }
        }
      }

      const updatedResult: SearchResult = {
        ...wordSearchResult,
        currentPage: newPage,
        bookSentences: bookSentencesWithTranslation
      }

      setWordSearchResult(updatedResult)
    } catch (error) {
      console.error('Page change error:', error)
    }
  }, [book.text, wordSearchResult, allBookSentences, translationCache, sentencesPerPage])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Toolbar */}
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

      {/* Main content */}
      <main className="flex-1 p-4 pt-4 pb-20 md:pb-24 lg:pb-20">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Kitap Okuyucu */}
          <div className="order-1 md:order-1">
            {readerState.viewMode === 'pdf' ? (
              <PDFViewer
                key={book.id}
                book={book}
                currentPage={readerState.currentPage}
                searchTerm={readerState.searchTerm}
                onPageChange={handlePageChange}
                onDocumentLoad={handleDocumentLoad}
                onError={handleError}
              />
            ) : (
              <TextViewer
                key={book.id}
                book={book}
                currentPage={readerState.currentPage}
                searchTerm={readerState.searchTerm}
                onPageChange={handlePageChange}
                onDocumentLoad={handleDocumentLoad}
              />
            )}
          </div>

          {/* Kelime Sonuçları - Kitabın Altında */}
          {wordSearchResult && (
            <div ref={wordDetailCardRef} className="order-2 md:order-2">
              <WordDetailCard 
                result={wordSearchResult} 
                isLoading={isWordSearching}
                onPageChange={handleWordPageChange}
                bookTitle={book.title}
                bookId={book.id}
                onWordSaved={(newWord) => {
                  if (newWord) {
                    setSavedWords(prev => [...prev, newWord])
                  } else if (user) {
                    getNotebookWords(user.id).then(words => {
                      const filteredWords = words.filter(w => w.bookTitle === book.title)
                      setSavedWords(filteredWords)
                    }).catch(console.error)
                  }
                }}
              />
            </div>
          )}
        </div>
      </main>

      {/* Search overlay */}
      <SearchOverlay
        searchTerm={readerState.searchTerm}
        currentMatchIndex={readerState.currentMatchIndex}
        totalMatches={readerState.matches.reduce((total, match) => total + match.matchCount, 0)}
        onPreviousMatch={handlePreviousMatch}
        onNextMatch={handleNextMatch}
        onClose={() => handleSearchChange('')}
      />

      {/* Page navigation */}
      <PageNavigation
        currentPage={readerState.currentPage}
        totalPages={readerState.totalPages}
        onPageChange={handlePageChange}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
      />

      {/* Notebook Panel - Desktop */}
      {book.text && (
        <NotebookPanel 
          onSearchWord={handleWordSearch}
          bookTitle={book.title}
        />
      )}

      {/* Notebook Panel - Mobile */}
      {book.text && (
        <NotebookPanelMobile 
          onSearchWord={handleWordSearch}
          bookTitle={book.title}
        />
      )}
    </div>
  )
}
