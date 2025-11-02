'use client'

import { useState, useEffect, useCallback } from 'react'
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
}

export default function PDFViewer({
  book,
  currentPage,
  searchTerm,
  onPageChange: _onPageChange, // eslint-disable-line @typescript-eslint/no-unused-vars
  onDocumentLoad,
  onError
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)

  // Client-side kontrolü
  useEffect(() => {
    setIsClient(true)
  }, [])

  const handleDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
    setIsLoading(false)
    setError(null)
    onDocumentLoad(numPages)
  }, [onDocumentLoad])

  const handleDocumentLoadError = useCallback((error: Error) => {
    console.error('PDF yükleme hatası:', error)
    setError(error.message)
    setIsLoading(false)
    onError(error)
  }, [onError])

  const handlePageLoadSuccess = useCallback(async () => {
    // Text layer yüklenene kadar bekle
    const isReady = await waitForTextLayer(3000)
    
    if (isReady && searchTerm) {
      // Arama terimi varsa highlight yap
      setTimeout(() => {
        highlightTextInPDF(searchTerm, true)
      }, 100)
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

  // Sayfa değiştiğinde highlight'ı temizle ve yeniden uygula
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
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">PDF yükleniyor...</p>
        </div>
      </div>
    )
  }

  // PDF URL'i kontrol et
  if (!book.pdf_url) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="text-center">
          <div className="text-4xl mb-4">📄</div>
          <p className="text-gray-600 dark:text-gray-400">
            PDF dosyası bulunamadı
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
        <div className="text-center">
          <div className="text-4xl mb-4">❌</div>
          <p className="text-red-600 dark:text-red-400 mb-2">
            PDF yüklenirken hata oluştu
          </p>
          <p className="text-sm text-red-500 dark:text-red-500">
            {error}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        {isLoading && (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">
                PDF yükleniyor...
              </p>
            </div>
          </div>
        )}
        
        <Document
          file={book.pdf_url}
          onLoadSuccess={handleDocumentLoadSuccess}
          onLoadError={handleDocumentLoadError}
          loading={null} // Custom loading gösteriyoruz
          className="w-full"
        >
          <Page
            pageNumber={currentPage}
            onLoadSuccess={handlePageLoadSuccess}
            renderTextLayer={true}
            renderAnnotationLayer={false}
            className="w-full"
            width={undefined} // Responsive width
          />
        </Document>
      </div>
      
      {/* Sayfa bilgisi */}
      {numPages > 0 && (
        <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          Sayfa {currentPage} / {numPages}
        </div>
      )}
    </div>
  )
}
