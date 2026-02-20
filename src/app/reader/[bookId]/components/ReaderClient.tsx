'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Book } from '@/types/supabase'
import { ReaderState, SearchResult, SavedWord } from '@/types'
import { updateReaderUrl, findSentencesWithWord } from '@/lib/reader-utils'
import { clientStorage, mockWordData, mockExamples } from '@/lib/db'
import { getWordDefinitions, translateWithGoogle, generateExamples, batchTranslateWithGoogle, WordDefinition } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useLearningContext } from '@/context/LearningContext'
import { getNotebookWords } from '@/lib/supabase/saved-words'
import ReaderToolbar from './ReaderToolbar'
import PDFViewer from './PDFViewer'
import TextViewer from './TextViewer'
import SearchOverlay from './SearchOverlay'
import PageNavigation from './PageNavigation'
import WordSelectionPopup from './WordSelectionPopup'
import { WordDetailCard } from '@/components/word-detail'
import { NotebookPanel, NotebookPanelMobile } from '@/components/notebook'

// Translates a page of sentences using batch API — uncached ones translated in one request
async function translateSentences(
  sentences: { sentence: string; pageNumber: number }[],
  targetLang: string,
  sourceLang: string,
  cache: Map<string, string>,
  setCache: React.Dispatch<React.SetStateAction<Map<string, string>>>
): Promise<{ sentence: string; pageNumber: number }[]> {
  const uncached = sentences.filter(s => !cache.has(s.sentence))

  let newTranslations: string[] = []
  if (uncached.length > 0) {
    try {
      const result = await batchTranslateWithGoogle(
        uncached.map(s => s.sentence),
        targetLang,
        sourceLang
      )
      newTranslations = result.translatedTexts
      setCache(prev => {
        const next = new Map(prev)
        uncached.forEach((s, i) => { if (newTranslations[i]) next.set(s.sentence, newTranslations[i]) })
        return next
      })
    } catch {
      newTranslations = uncached.map(() => '')
    }
  }

  return sentences.map(sd => {
    const cached = cache.get(sd.sentence)
    if (cached) return { sentence: `${sd.sentence}\n${cached}`, pageNumber: sd.pageNumber }
    const idx = uncached.findIndex(u => u.sentence === sd.sentence)
    const translated = idx !== -1 ? newTranslations[idx] : ''
    return { sentence: translated ? `${sd.sentence}\n${translated}` : sd.sentence, pageNumber: sd.pageNumber }
  })
}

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
  const { sourceLanguage, targetLanguage } = useLearningContext()
  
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
  const [savedWords, setSavedWords] = useState<SavedWord[]>([])
  const [isClient, setIsClient] = useState(false)
  const sentencesPerPage = 10
  const wordDetailCardRef = useRef<HTMLDivElement>(null)

  // Text selection state
  const [selectedText, setSelectedText] = useState<string>('')
  const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null)

  // URL update
  const updateUrl = useCallback((page?: number, highlight?: string) => {
    const newUrl = updateReaderUrl(window.location.pathname, page, highlight)
    router.replace(newUrl, { scroll: false })
  }, [router])

  // Page change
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

  // Search
  const handleSearchChange = useCallback((searchTerm: string) => {
    setReaderState(prev => ({
      ...prev,
      searchTerm,
      currentMatchIndex: 0,
      matches: [] // Reset matches, will be updated by viewers
    }))
    updateUrl(readerState.currentPage, searchTerm)
    
    // If search is cleared, also clear word search results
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
  const handleError = useCallback(() => {
    // If PDF cannot be loaded, switch to text viewer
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

      // Close search with Escape
      if (e.key === 'Escape') {
        handleSearchChange('')
        return
      }

      // Page navigation with arrow keys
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

  // Client-side rendering check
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
        } catch {
        }
      } else {
        const words = clientStorage.getBookWords(book.title)
        setSavedWords(words)
      }
    }
    
    loadWords()
  }, [isClient, user, book.title])

  // Auto scroll when word search results arrive - to the top of WordDetailCard
  useEffect(() => {
    if (wordSearchResult && wordDetailCardRef.current && !isWordSearching) {
      // Scroll with a short delay (for DOM update)
      setTimeout(() => {
        const element = wordDetailCardRef.current
        if (element) {
          // Get element position and account for toolbar height
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
          const offset = 120 // For toolbar height and some spacing

          window.scrollTo({
            top: elementPosition - offset,
            behavior: 'smooth'
          })
        }
      }, 100)
    }
  }, [wordSearchResult, isWordSearching])

  // Handle text selection from viewers
  const handleTextSelect = useCallback((text: string, position: { x: number; y: number }) => {
    // Only show popup for single words or short phrases
    const words = text.trim().split(/\s+/)
    if (words.length <= 3 && text.length <= 50) {
      setSelectedText(text)
      setSelectionPosition(position)
    }
  }, [])

  // Close selection popup
  const handleCloseSelectionPopup = useCallback(() => {
    setSelectedText('')
    setSelectionPosition(null)
    // Clear browser selection
    window.getSelection()?.removeAllRanges()
  }, [])


  // Word search handler (same as main page)
  const handleWordSearch = useCallback(async (word: string) => {
    if (!book.text) {
      alert('Book text not found.')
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
      
      // FIRST check database - if word exists, get definitions and AI sentences from there
      const { getWordByWordAndLang } = await import('@/lib/supabase/words')
      
      let translation: string
      let wordDefinitions: WordDefinition[] = []
      let exampleSentences: string[] = []
      
      const existingWord = await getWordByWordAndLang(
        word,
        sourceLanguage,
        targetLanguage
      )
      
      if (existingWord) {
        // Word exists in database - get definitions and AI sentences from there
        translation = existingWord.translation
        wordDefinitions = existingWord.allDefinitions || []
        exampleSentences = existingWord.aiExampleSentences || []
      } else {
        // Word not in database - fetch translation, definitions and examples in parallel
        const wordLower = word.toLowerCase()
        const mockData = mockWordData[wordLower]

        const [translationResult, definitionsResult, examplesResult] = await Promise.allSettled([
          mockData?.translation
            ? Promise.resolve({ translatedText: mockData.translation, sourceLanguage, targetLanguage })
            : translateWithGoogle(word, targetLanguage, sourceLanguage),
          getWordDefinitions(word, sourceLanguage, targetLanguage),
          mockExamples[wordLower]
            ? Promise.resolve({ examples: mockExamples[wordLower] })
            : generateExamples(word, 3, undefined, sourceLanguage, targetLanguage),
        ])

        translation = translationResult.status === 'fulfilled'
          ? translationResult.value.translatedText
          : `${word}: translation not found`

        wordDefinitions = definitionsResult.status === 'fulfilled'
          ? definitionsResult.value.definitions.map((def, index) => ({
              ...def,
              translation: definitionsResult.value.translations[index]
            }))
          : []

        exampleSentences = examplesResult.status === 'fulfilled'
          ? examplesResult.value.examples
          : []
      }
      
      // Translate book sentences (only current page) — batch translate uncached ones
      const startIndex = (initialPage - 1) * sentencesPerPage
      const endIndex = startIndex + sentencesPerPage
      const currentPageSentences = allSentences.slice(startIndex, endIndex)

      const bookSentencesWithTranslation = await translateSentences(
        currentPageSentences, targetLanguage, sourceLanguage, translationCache, setTranslationCache
      )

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
    } catch {
      alert('An error occurred during search.')
    } finally {
      setIsWordSearching(false)
    }
  }, [book.text, translationCache, sourceLanguage, targetLanguage])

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

      const bookSentencesWithTranslation = await translateSentences(
        currentPageSentences, targetLanguage, sourceLanguage, translationCache, setTranslationCache
      )

      const updatedResult: SearchResult = {
        ...wordSearchResult,
        currentPage: newPage,
        bookSentences: bookSentencesWithTranslation
      }

      setWordSearchResult(updatedResult)
    } catch {
    }
  }, [book.text, wordSearchResult, allBookSentences, translationCache, sentencesPerPage, sourceLanguage, targetLanguage])

  // Handle search from selection popup
  const handleSearchFromSelection = useCallback((word: string) => {
    handleCloseSelectionPopup()
    handleWordSearch(word)
  }, [handleCloseSelectionPopup, handleWordSearch])

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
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
        savedWords={savedWords}
      />

      {/* Main content */}
      <main className="flex-1 p-4 pt-4 pb-4 md:pb-24 lg:pb-20 overflow-x-hidden">
        <div className="max-w-6xl mx-auto space-y-6 w-full">
          {/* Book Reader */}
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
                onTextSelect={handleTextSelect}
              />
            ) : (
              <TextViewer
                key={book.id}
                book={book}
                currentPage={readerState.currentPage}
                searchTerm={readerState.searchTerm}
                onPageChange={handlePageChange}
                onDocumentLoad={handleDocumentLoad}
                onTextSelect={handleTextSelect}
              />
            )}
          </div>

          {/* Word Results - Below the Book */}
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
                    }).catch(() => {})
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

      {/* Word Selection Popup */}
      <WordSelectionPopup
        selectedText={selectedText}
        position={selectionPosition}
        onSearch={handleSearchFromSelection}
        onClose={handleCloseSelectionPopup}
        isSearching={isWordSearching}
      />
    </div>
  )
}
