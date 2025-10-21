'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Book } from '@/types/supabase'
import { ReaderState } from '@/types'
import { updateReaderUrl } from '@/lib/reader-utils'
import ReaderToolbar from './ReaderToolbar'
import PDFViewer from './PDFViewer'
import TextViewer from './TextViewer'
import SearchOverlay from './SearchOverlay'
import PageNavigation from './PageNavigation'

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
  
  // State
  const [readerState, setReaderState] = useState<ReaderState>({
    currentPage: initialPage,
    totalPages: 0,
    searchTerm: initialHighlight,
    matches: [],
    currentMatchIndex: 0,
    viewMode: book.pdf_url ? 'pdf' : 'text'
  })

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

  return (
    <div className="min-h-screen flex flex-col">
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
      />

      {/* Main content */}
      <main className="flex-1 p-4 pt-8 pb-20">
        {readerState.viewMode === 'pdf' ? (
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
    </div>
  )
}
