'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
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
}

export default function ReaderToolbar({
  book,
  currentPage,
  totalPages,
  searchTerm,
  onSearchChange,
  onPageChange,
  onPreviousPage,
  onNextPage
}: ReaderToolbarProps) {
  const router = useRouter()
  const [isSearchVisible, setIsSearchVisible] = useState(false)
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

  // Search term değiştiğinde parent'a bildir (debounce ile)
  useEffect(() => {
    // Önceki timer'ı temizle
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Yeni timer başlat
    debounceTimerRef.current = setTimeout(() => {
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

  const handleSearchToggle = () => {
    const newVisibility = !isSearchVisible
    setIsSearchVisible(newVisibility)
    if (!newVisibility) {
      // Arama kapatıldığında temizle
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      setLocalSearchTerm('')
      onSearchChangeRef.current('')
    }
  }

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 1 && value <= totalPages) {
      onPageChange(value)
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

          {/* Orta - Sayfa navigasyonu */}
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

          {/* Sağ taraf - Arama */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSearchToggle}
              className={`flex items-center justify-center w-10 h-10 rounded-lg transition-colors ${
                isSearchVisible || localSearchTerm
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
              aria-label="Arama"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Arama çubuğu */}
        {isSearchVisible && (
          <div className="pb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={localSearchTerm}
                onChange={(e) => setLocalSearchTerm(e.target.value)}
                placeholder="Kitapta kelime ara..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>
          </div>
        )}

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
