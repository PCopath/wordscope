'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { XCircle, FileText } from 'lucide-react'
import { Book } from '@/types/supabase'
import { highlightTextInPDF, clearAllHighlights, waitForTextLayer } from '@/lib/pdf-highlight'

// TextLayer stillerini import et
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'

// react-pdf'i sadece client-side'da yükle
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Document: React.ComponentType<any>, Page: React.ComponentType<any>, pdfjs: any

if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const reactPdf = require('react-pdf')
  Document = reactPdf.Document
  Page = reactPdf.Page
  pdfjs = reactPdf.pdfjs

  // PDF.js worker'ı yapılandır
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js'
}

interface PDFViewerProps {
  book: Book
  currentPage: number
  searchTerm: string
  onPageChange: (page: number) => void
  onDocumentLoad: (numPages: number) => void
  onError: (error: Error) => void
  onTextSelect?: (text: string, position: { x: number; y: number }) => void
}

export default function PDFViewer({
  book,
  currentPage,
  searchTerm,
  onPageChange: _onPageChange, // eslint-disable-line @typescript-eslint/no-unused-vars
  onDocumentLoad,
  onError,
  onTextSelect
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [pageWidth, setPageWidth] = useState<number>(800)
  const [documentKey, setDocumentKey] = useState<string>(book.pdf_url || '')
  const containerRef = useRef<HTMLDivElement>(null)

  // Handle text selection in PDF
  const handleMouseUp = useCallback(() => {
    if (!onTextSelect) return

    const selection = window.getSelection()
    if (!selection || selection.isCollapsed) return

    const selectedText = selection.toString().trim()
    if (!selectedText) return

    // Get selection position
    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()

    // Calculate position (center bottom of selection)
    const x = rect.left + rect.width / 2
    const y = rect.bottom + window.scrollY + 10

    onTextSelect(selectedText, { x, y })
  }, [onTextSelect])

  // Handle touch selection (for mobile)
  const handleTouchEnd = useCallback(() => {
    // Small delay to allow selection to complete
    setTimeout(() => {
      handleMouseUp()
    }, 100)
  }, [handleMouseUp])

  // Book değiştiğinde PDF'i sıfırla ve yeniden yükle
  useEffect(() => {
    if (book.pdf_url && book.pdf_url !== documentKey) {
      // State'leri sıfırla
      setNumPages(0)
      setIsLoading(true)
      setError(null)
      setDocumentKey(book.pdf_url)
      // Highlight'ları temizle
      clearAllHighlights()
    }
  }, [book.pdf_url, documentKey])

  // Client-side kontrolü ve genişlik hesaplaması
  useEffect(() => {
    setIsClient(true)

    const calculateWidth = () => {
      if (typeof window !== 'undefined') {
        // Mobil için: ekran genişliği - padding (16px)
        // Desktop için: maksimum 1000px, ama container genişliğine göre
        const width = window.innerWidth > 768
          ? Math.min(1000, window.innerWidth - 80)
          : window.innerWidth - 16
        setPageWidth(width)
      }
    }

    // İlk yüklemede hesapla
    calculateWidth()

    // Sadece orientation change'de yeniden hesapla (zoom'u ignore et)
    const handleOrientationChange = () => {
      // Orientation change sonrası kısa bir gecikme ile hesapla
      setTimeout(calculateWidth, 100)
    }

    // Modern browsers için screen.orientation API
    if (screen.orientation) {
      screen.orientation.addEventListener('change', handleOrientationChange)
    }

    // Fallback: orientationchange event (iOS Safari için)
    window.addEventListener('orientationchange', handleOrientationChange)

    return () => {
      if (screen.orientation) {
        screen.orientation.removeEventListener('change', handleOrientationChange)
      }
      window.removeEventListener('orientationchange', handleOrientationChange)
    }
  }, [])

  const handleDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    try {
      setNumPages(numPages)
      setIsLoading(false)
      setError(null)
      onDocumentLoad(numPages)
    } catch (error) {
      setError('An error occurred while loading the PDF')
      setIsLoading(false)
      onError(error as Error)
    }
  }, [onDocumentLoad, onError])

  const handleDocumentLoadError = useCallback((error: Error) => {
    setError(error.message)
    setIsLoading(false)
    onError(error)
  }, [onError])

  const handlePageLoadSuccess = useCallback(async () => {
    try {
      // Text layer yüklenene kadar bekle
      const isReady = await waitForTextLayer(3000)
      
      if (isReady && searchTerm) {
        // If search term exists, highlight it
        setTimeout(() => {
          highlightTextInPDF(searchTerm, true)
        }, 100)
      }
    } catch {
      // Continue even if there's an error
    }
  }, [searchTerm])

  // Search term değiştiğinde highlight'ı güncelle
  useEffect(() => {
    if (searchTerm) {
      // Text layer hazır olana kadar bekle
      waitForTextLayer(1000).then((isReady) => {
        if (isReady) {
          highlightTextInPDF(searchTerm, true)
        }
      })
    } else {
      clearAllHighlights()
    }
  }, [searchTerm])

  // Clear highlight when page changes and reapply it
  useEffect(() => {
    if (searchTerm) {
      // Kısa bir gecikme ile highlight'ı uygula
      const timer = setTimeout(() => {
        waitForTextLayer(500).then((isReady) => {
          if (isReady) {
            highlightTextInPDF(searchTerm, true)
          }
        })
      }, 200)
      
      return () => clearTimeout(timer)
    }
  }, [currentPage, searchTerm])

  // Client-side yüklenene kadar loading göster
  if (!isClient) {
    return (
      <div className="flex items-center justify-center h-64 md:h-96 bg-muted rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm md:text-base text-muted-foreground">Loading PDF...</p>
        </div>
      </div>
    )
  }

  // PDF URL'i kontrol et
  if (!book.pdf_url) {
    return (
      <div className="flex items-center justify-center h-64 md:h-96 bg-muted rounded-lg">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <FileText className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground" />
          </div>
          <p className="text-sm md:text-base text-muted-foreground">
            PDF file not found
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 md:h-96 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
        <div className="text-center px-4">
          <div className="flex justify-center mb-4">
            <XCircle className="w-12 h-12 md:w-16 md:h-16 text-red-600 dark:text-red-400" />
          </div>
          <p className="text-sm md:text-base text-red-600 dark:text-red-400 mb-2">
            An error occurred while loading the PDF
          </p>
          <p className="text-xs md:text-sm text-red-500 dark:text-red-500">
            {error}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-2 md:px-4 lg:px-6">
      <div className="bg-card rounded-lg shadow-lg border border-border overflow-hidden">
        {isLoading && (
          <div className="flex items-center justify-center h-64 md:h-96">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">
                Loading PDF...
              </p>
            </div>
          </div>
        )}

        <div
          ref={containerRef}
          className="w-full flex justify-center overflow-x-hidden reader-pdf-viewer select-text"
          onMouseUp={handleMouseUp}
          onTouchEnd={handleTouchEnd}
        >
          {book.pdf_url && Document && Page && (
            <Document
              key={documentKey}
              file={book.pdf_url}
              onLoadSuccess={handleDocumentLoadSuccess}
              onLoadError={handleDocumentLoadError}
              loading={null} // Custom loading gösteriyoruz
              className="flex justify-center"
            >
              <Page
                key={`${documentKey}-${currentPage}`}
                pageNumber={currentPage}
                onLoadSuccess={handlePageLoadSuccess}
                renderTextLayer={true}
                renderAnnotationLayer={false}
                width={pageWidth}
                className="max-w-full"
              />
            </Document>
          )}
        </div>
      </div>
      
      {/* Page information */}
      {numPages > 0 && (
        <div className="mt-3 md:mt-4 text-center text-xs md:text-sm text-muted-foreground">
          Page {currentPage} / {numPages}
        </div>
      )}
    </div>
  )
}
