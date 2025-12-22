'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowLeft, ChevronLeft, ChevronRight, Loader2, Clock, BookMarked } from 'lucide-react'
import { Book } from '@/types/supabase'
import { SavedWord } from '@/types'
import { clientStorage } from '@/lib/db'

interface ReaderToolbarProps {
  book: Book
  currentPage: number
  totalPages: number
  searchTerm: string
  onSearchChange: (term: string) => void
  onPageChange: (page: number) => void
  onPreviousPage: () => void
  onNextPage: () => void
  onWordSearch?: (word: string) => void
  isWordSearching?: boolean
  hasBookText?: boolean
  savedWords?: SavedWord[]
}

export default function ReaderToolbar({
  book,
  currentPage,
  totalPages,
  searchTerm,
  onSearchChange,
  onPageChange,
  onPreviousPage,
  onNextPage,
  onWordSearch,
  isWordSearching = false,
  hasBookText = false,
  savedWords = []
}: ReaderToolbarProps) {
  const router = useRouter()
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const onSearchChangeRef = useRef(onSearchChange)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Load search history on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSearchHistory(clientStorage.getSearchHistory(10))
    }
  }, [])

  // Keep onSearchChange callback up to date
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange
  }, [onSearchChange])

  // Set searchTerm on first mount
  useEffect(() => {
    setLocalSearchTerm(searchTerm || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  // Notify parent when search term changes for PDF/text highlighting only (with debounce)
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    debounceTimerRef.current = setTimeout(() => {
      onSearchChangeRef.current(localSearchTerm)
      // Show suggestions when typing
      if (localSearchTerm.trim()) {
        setShowSuggestions(true)
      }
    }, 300)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [localSearchTerm])

  // Get suggestions based on search term
  const getSuggestions = () => {
    const term = localSearchTerm.trim().toLowerCase()
    if (!term) {
      // Show recent searches and saved words
      const savedWordsList = savedWords
        .slice(0, 5)
        .map(w => w.word?.word || w.wordString || '')
        .filter(Boolean)
      
      return {
        history: searchHistory.slice(0, 5),
        savedWords: savedWordsList
      }
    }

    // Filter suggestions
    const filteredHistory = searchHistory.filter(word => 
      word.toLowerCase().includes(term)
    ).slice(0, 5)

    const filteredSaved = savedWords
      .map(w => w.word?.word || w.wordString || '')
      .filter(word => word && word.toLowerCase().includes(term))
      .slice(0, 5)

    return {
      history: filteredHistory,
      savedWords: filteredSaved
    }
  }

  const suggestions = getSuggestions()
  const totalSuggestions = suggestions.history.length + suggestions.savedWords.length

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (selectedIndex >= 0 && totalSuggestions > 0) {
        // Select from suggestions
        const allSuggestions = [...suggestions.history, ...suggestions.savedWords]
        const selectedWord = allSuggestions[selectedIndex]
        if (selectedWord) {
          setLocalSearchTerm(selectedWord)
          setShowSuggestions(false)
          handleWordSearch(selectedWord)
        }
      } else {
        // Normal search
        handleWordSearch()
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => 
        prev < totalSuggestions - 1 ? prev + 1 : prev
      )
      setShowSuggestions(true)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1)
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
      setSelectedIndex(-1)
    }
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
        setSelectedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleBackClick = () => {
    router.push('/')
  }

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 1 && value <= totalPages) {
      onPageChange(value)
    }
  }

  // Perform word search
  const handleWordSearch = (word?: string) => {
    const term = word || localSearchTerm.trim()
    if (term && onWordSearch && hasBookText && !isWordSearching) {
      // Save to history
      clientStorage.addToSearchHistory(term)
      // Update search history state
      setSearchHistory(clientStorage.getSearchHistory(10))
      
      onWordSearch(term)
      setShowSuggestions(false)
      setSelectedIndex(-1)
    }
  }

  const handleSuggestionClick = (word: string) => {
    setLocalSearchTerm(word)
    setShowSuggestions(false)
    handleWordSearch(word)
  }

  const handleInputFocus = () => {
    if (localSearchTerm.trim() || searchHistory.length > 0 || savedWords.length > 0) {
      setShowSuggestions(true)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value)
    setSelectedIndex(-1)
    if (e.target.value.trim()) {
      setShowSuggestions(true)
    }
  }

  return (
    <div className="bg-card border-b border-border shadow-sm overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between min-h-[64px] md:h-16">
          {/* Left side - Back button and book title */}
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBackClick}
              className="flex items-center justify-center w-10 h-10 md:w-10 md:h-10 rounded-lg bg-muted hover:bg-muted/80 dark:hover:bg-muted/60 transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            
            <div className="hidden sm:block">
              <h1 className="text-base md:text-lg font-semibold text-foreground truncate max-w-xs">
                {book.title}
              </h1>
            </div>
          </div>

          {/* Center - Page navigation (hidden on mobile) */}
          <div className="hidden md:flex items-center space-x-2">
            <button
              onClick={onPreviousPage}
              disabled={currentPage <= 1}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 dark:hover:bg-muted/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={handlePageInputChange}
                className="w-16 px-2 py-1.5 text-center text-sm border border-border rounded bg-card text-foreground min-h-[44px]"
                aria-label="Page number"
              />
              <span className="text-sm text-muted-foreground">
                / {totalPages}
              </span>
            </div>

            <button
              onClick={onNextPage}
              disabled={currentPage >= totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 dark:hover:bg-muted/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Next page"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          </div>

          {/* Right side - Enhanced Search */}
          <div className="flex items-center gap-1.5 md:gap-2 flex-1 md:flex-initial md:min-w-[320px] lg:min-w-[400px] xl:min-w-[500px] max-w-[600px] ml-1 md:ml-2">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleWordSearch(); }} 
              className="flex gap-1.5 md:gap-2 w-full items-center relative"
            >
              <div className="relative flex-1 min-w-0">
                {isWordSearching ? (
                  <Loader2 className="absolute left-3 md:left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-primary animate-spin" />
                ) : (
                  <Search className="absolute left-3 md:left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                )}
                <input
                  ref={searchInputRef}
                  type="text"
                  value={localSearchTerm}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  onFocus={handleInputFocus}
                  placeholder="Search with WordScopeAI"
                  className="w-full pl-10 md:pl-12 pr-3 md:pr-4 py-2.5 md:py-3 text-sm md:text-base border-2 border-border rounded-lg md:rounded-xl bg-card text-foreground placeholder-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm hover:shadow-md min-h-[44px]"
                  disabled={isWordSearching}
                />
                
                {/* Suggestions Dropdown */}
                {showSuggestions && totalSuggestions > 0 && (
                  <div
                    ref={suggestionsRef}
                    className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto"
                  >
                    {/* Search History */}
                    {suggestions.history.length > 0 && (
                      <div className="p-2">
                        <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          <Clock className="w-3 h-3" />
                          Recent Searches
                        </div>
                        {suggestions.history.map((word, index) => (
                          <button
                            key={`history-${word}-${index}`}
                            type="button"
                            onClick={() => handleSuggestionClick(word)}
                            className={`w-full text-left px-4 py-2.5 rounded-lg hover:bg-muted transition-colors ${
                              selectedIndex === index ? 'bg-primary/10 dark:bg-primary/20' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium text-foreground">
                                {word}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Saved Words */}
                    {suggestions.savedWords.length > 0 && (
                      <div className="p-2 border-t border-border">
                        <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          <BookMarked className="w-3 h-3" />
                          Saved Words
                        </div>
                        {suggestions.savedWords.map((word, index) => {
                          const historyOffset = suggestions.history.length
                          return (
                            <button
                              key={`saved-${word}-${index}`}
                              type="button"
                              onClick={() => handleSuggestionClick(word)}
                              className={`w-full text-left px-4 py-2.5 rounded-lg hover:bg-muted transition-colors ${
                                selectedIndex === historyOffset + index ? 'bg-primary/10 dark:bg-primary/20' : ''
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <BookMarked className="w-4 h-4 text-primary" />
                                <span className="text-sm font-medium text-foreground">
                                  {word}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <button
                type="submit"
                disabled={!localSearchTerm.trim() || isWordSearching || !hasBookText}
                className="px-4 md:px-6 py-2.5 md:py-3 bg-primary text-primary-foreground rounded-lg md:rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-xs md:text-sm font-semibold whitespace-nowrap min-w-[44px] md:min-w-[80px] shadow-sm hover:shadow-md"
              >
                {isWordSearching ? (
                  <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
                ) : (
                  <span>Search</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Mobile page navigation */}
        <div className="md:hidden pb-2.5 md:pb-3 flex items-center justify-center px-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onPreviousPage}
              disabled={currentPage <= 1}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 dark:hover:bg-muted/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={handlePageInputChange}
                className="w-14 md:w-16 px-2 py-1.5 text-center text-sm border border-border rounded bg-card text-foreground min-h-[44px]"
                aria-label="Page number"
              />
              <span className="text-sm text-muted-foreground">
                / {totalPages}
              </span>
            </div>

            <button
              onClick={onNextPage}
              disabled={currentPage >= totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 dark:hover:bg-muted/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Next page"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>

        {/* Mobil kitap adı */}
        <div className="sm:hidden pb-2 px-3">
          <h1 className="text-sm font-medium text-foreground truncate">
            {book.title}
          </h1>
        </div>
      </div>
    </div>
  )
}
