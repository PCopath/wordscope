'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react'

interface PageNavigationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  onPreviousPage: () => void
  onNextPage: () => void
}

export default function PageNavigation({
  currentPage,
  totalPages,
  onPageChange,
  onPreviousPage,
  onNextPage
}: PageNavigationProps) {
  const [isPageInputVisible, setIsPageInputVisible] = useState(false)
  const [pageInput, setPageInput] = useState(currentPage.toString())

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const page = parseInt(pageInput, 10)
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      onPageChange(page)
      setIsPageInputVisible(false)
    }
  }

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageInput(e.target.value)
  }

  const progressPercentage = totalPages > 0 ? (currentPage / totalPages) * 100 : 0

  return (
    <div className="sticky bottom-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Sol taraf - Önceki sayfa */}
          <button
            onClick={onPreviousPage}
            disabled={currentPage <= 1}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Önceki
            </span>
          </button>

          {/* Orta - Sayfa bilgisi ve progress */}
          <div className="flex-1 max-w-md mx-4">
            {/* Progress bar */}
            <div className="mb-2">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                <div
                  className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* Sayfa bilgisi */}
            <div className="flex items-center justify-center space-x-2">
              {isPageInputVisible ? (
                <form onSubmit={handlePageInputSubmit} className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={pageInput}
                    onChange={handlePageInputChange}
                    className="w-16 px-2 py-1 text-center text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    Git
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPageInputVisible(false)}
                    className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                  >
                    İptal
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setIsPageInputVisible(true)}
                  className="flex items-center space-x-2 px-3 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Sayfa {currentPage} / {totalPages}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Sağ taraf - Sonraki sayfa */}
          <button
            onClick={onNextPage}
            disabled={currentPage >= totalPages}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Sonraki
            </span>
            <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  )
}
