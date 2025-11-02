'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowLeft, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { Book } from '@/types/supabase'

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
  hasBookText = false
}: ReaderToolbarProps) {
  const router = useRouter()
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm)
  const onSearchChangeRef = useRef(onSearchChange)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // onSearchChange callback'ini güncel tut
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange
  }, [onSearchChange])

  // İlk mount'ta searchTerm'i set et
  useEffect(() => {
    setLocalSearchTerm(searchTerm || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Sadece mount'ta çalış

  // Search term değiştiğinde sadece PDF/text highlight için parent'a bildir (debounce ile)
  // Kelime araması sadece Enter veya buton ile yapılacak
  useEffect(() => {
    // Önceki timer'ı temizle
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Yeni timer başlat - sadece PDF/text highlight için
    debounceTimerRef.current = setTimeout(() => {
      // PDF/text highlight için search change'i çağır
      onSearchChangeRef.current(localSearchTerm)
    }, 300) // Debounce

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [localSearchTerm])

  const handleBackClick = () => {
    router.push('/')
  }

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 1 && value <= totalPages) {
      onPageChange(value)
    }
  }

  // Kelime araması yap (Enter veya buton ile)
  const handleWordSearch = () => {
    const trimmedTerm = localSearchTerm.trim()
    if (trimmedTerm && onWordSearch && hasBookText && !isWordSearching) {
      onWordSearch(trimmedTerm)
    }
  }

  // Enter tuşu ile kelime araması
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleWordSearch()
    }
  }

  return (
    <div className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Sol taraf - Geri butonu ve kitap adı */}
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBackClick}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Geri dön"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate max-w-xs">
                {book.title}
              </h1>
            </div>
          </div>

          {/* Orta - Sayfa navigasyonu (mobilde gizle) */}
          <div className="hidden md:flex items-center space-x-2">
            <button
              onClick={onPreviousPage}
              disabled={currentPage <= 1}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Önceki sayfa"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>

            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={handlePageInputChange}
                className="w-16 px-2 py-1 text-center text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                aria-label="Sayfa numarası"
              />
              <span className="text-sm text-gray-500 dark:text-gray-400">
                / {totalPages}
              </span>
            </div>

            <button
              onClick={onNextPage}
              disabled={currentPage >= totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Sonraki sayfa"
            >
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* Sağ taraf - Arama (toolbar içinde entegre) */}
          <div className="flex items-center gap-2 flex-1 md:flex-initial md:min-w-[280px] lg:min-w-[320px] max-w-[400px] ml-2">
            <form 
              onSubmit={(e) => { e.preventDefault(); handleWordSearch(); }} 
              className="flex gap-2 w-full items-center"
            >
              <div className="relative flex-1 min-w-0">
                {isWordSearching ? (
                  <Loader2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-blue-500 animate-spin" />
                ) : (
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                )}
                <input
                  type="text"
                  value={localSearchTerm}
                  onChange={(e) => setLocalSearchTerm(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Kelime ara..."
                  className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isWordSearching}
                />
              </div>
              <button
                type="submit"
                disabled={!localSearchTerm.trim() || isWordSearching || !hasBookText}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center text-sm font-medium whitespace-nowrap min-w-[60px]"
              >
                {isWordSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Ara</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Mobil sayfa navigasyonu */}
        <div className="md:hidden pb-3 flex items-center justify-center">
          <div className="flex items-center space-x-2">
            <button
              onClick={onPreviousPage}
              disabled={currentPage <= 1}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Önceki sayfa"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>

            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={handlePageInputChange}
                className="w-16 px-2 py-1 text-center text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                aria-label="Sayfa numarası"
              />
              <span className="text-sm text-gray-500 dark:text-gray-400">
                / {totalPages}
              </span>
            </div>

            <button
              onClick={onNextPage}
              disabled={currentPage >= totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Sonraki sayfa"
            >
              <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Mobil kitap adı */}
        <div className="sm:hidden pb-2">
          <h1 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {book.title}
          </h1>
        </div>
      </div>
    </div>
  )
}
