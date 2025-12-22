'use client'

import { useState, useEffect } from 'react'
import { FileText } from 'lucide-react'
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

  // Split text into pages
  useEffect(() => {
    const textPages = splitTextIntoPages(book.text)
    setPages(textPages)
    setNumPages(textPages.length)
    onDocumentLoad(textPages.length)
  }, [book.text, onDocumentLoad])

  // Create highlights for current page
  useEffect(() => {
    if (pages.length === 0) return

    const currentPageText = pages[currentPage - 1] || ''
    let segments = highlightWordsInText(currentPageText, searchTerm)
    
    // Determine active match (for now, make first match active)
    if (searchTerm && segments.some(s => s.isHighlight)) {
      const firstHighlightIndex = segments.findIndex(s => s.isHighlight)
      if (firstHighlightIndex !== -1) {
        segments = setActiveMatch(segments, firstHighlightIndex)
      }
    }
    
    setHighlightedSegments(segments)
  }, [pages, currentPage, searchTerm])

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentPage])

  if (pages.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 md:h-96 bg-muted dark:bg-card rounded-lg border border-border">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <FileText className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground" />
          </div>
          <p className="text-sm md:text-base text-muted-foreground">
            Book content not found
          </p>
        </div>
      </div>
    )
  }

  const currentPageText = pages[currentPage - 1] || ''

  return (
    <div className="w-full max-w-4xl mx-auto px-2 md:px-4 touch-pan-y">
      <div className="bg-card rounded-lg shadow-lg border border-border p-4 md:p-6 lg:p-8 touch-pinch-zoom reader-text-viewer">
        {/* Page header */}
        <div className="mb-4 md:mb-6 pb-3 md:pb-4 border-b border-border">
          <h2 className="text-base md:text-lg font-semibold text-foreground">
            {formatPageNumber(currentPage, numPages)}
          </h2>
        </div>

        {/* Page content */}
        <div className="prose prose-sm md:prose md:prose-lg max-w-none dark:prose-invert">
          <div className="leading-relaxed md:leading-relaxed text-foreground text-sm md:text-base">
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

        {/* If page is empty */}
        {!currentPageText.trim() && (
          <div className="text-center py-8 md:py-12">
            <div className="flex justify-center mb-4">
              <FileText className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground" />
            </div>
            <p className="text-sm md:text-base text-muted-foreground">
              This page is empty
            </p>
          </div>
        )}
      </div>

      {/* Page information */}
      <div className="mt-3 md:mt-4 text-center text-xs md:text-sm text-muted-foreground">
        {formatPageNumber(currentPage, numPages)}
      </div>
    </div>
  )
}
