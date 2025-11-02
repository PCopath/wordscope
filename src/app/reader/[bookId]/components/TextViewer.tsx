'use client'

import { useState, useEffect } from 'react'
import { Book } from '@/types/supabase'
import { 
  splitTextIntoPages, 
  highlightWordsInText, 
  setActiveMatch,
  formatPageNumber 
} from '@/lib/reader-utils'
import { HighlightedSegment } from '@/types'

interface TextViewerProps {
  book: Book
  currentPage: number
  searchTerm: string
  onPageChange: (page: number) => void
  onDocumentLoad: (numPages: number) => void
}

export default function TextViewer({
  book,
  currentPage,
  searchTerm,
  onPageChange: _onPageChange, // eslint-disable-line @typescript-eslint/no-unused-vars
  onDocumentLoad
}: TextViewerProps) {
  const [pages, setPages] = useState<string[]>([])
  const [highlightedSegments, setHighlightedSegments] = useState<HighlightedSegment[]>([])
  const [numPages, setNumPages] = useState(0)

  // Text'i sayfalara böl
  useEffect(() => {
    const textPages = splitTextIntoPages(book.text)
    setPages(textPages)
    setNumPages(textPages.length)
    onDocumentLoad(textPages.length)
  }, [book.text, onDocumentLoad])

  // Mevcut sayfa için highlight'ları oluştur
  useEffect(() => {
    if (pages.length === 0) return

    const currentPageText = pages[currentPage - 1] || ''
    let segments = highlightWordsInText(currentPageText, searchTerm)
    
    // Aktif match'i belirle (şimdilik ilk match'i aktif yap)
    if (searchTerm && segments.some(s => s.isHighlight)) {
      const firstHighlightIndex = segments.findIndex(s => s.isHighlight)
      if (firstHighlightIndex !== -1) {
        segments = setActiveMatch(segments, firstHighlightIndex)
      }
    }
    
    setHighlightedSegments(segments)
  }, [pages, currentPage, searchTerm])

  // Sayfa değiştiğinde scroll'u en üste al
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentPage])

  if (pages.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="text-center">
          <div className="text-4xl mb-4">📄</div>
          <p className="text-gray-600 dark:text-gray-400">
            Kitap içeriği bulunamadı
          </p>
        </div>
      </div>
    )
  }

  const currentPageText = pages[currentPage - 1] || ''

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        {/* Sayfa başlığı */}
        <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            {formatPageNumber(currentPage, numPages)}
          </h2>
        </div>

        {/* Sayfa içeriği */}
        <div className="prose prose-lg max-w-none dark:prose-invert">
          <div className="leading-relaxed text-gray-800 dark:text-gray-200">
            {highlightedSegments.map((segment, index) => (
              <span
                key={index}
                className={
                  segment.isActive
                    ? 'bg-orange-300 dark:bg-orange-600 px-1 rounded font-semibold'
                    : segment.isHighlight
                    ? 'bg-yellow-200 dark:bg-yellow-700 px-1 rounded'
                    : ''
                }
              >
                {segment.text}
              </span>
            ))}
          </div>
        </div>

        {/* Sayfa boşsa */}
        {!currentPageText.trim() && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📄</div>
            <p className="text-gray-500 dark:text-gray-400">
              Bu sayfa boş
            </p>
          </div>
        )}
      </div>

      {/* Sayfa bilgisi */}
      <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
        {formatPageNumber(currentPage, numPages)}
      </div>
    </div>
  )
}
