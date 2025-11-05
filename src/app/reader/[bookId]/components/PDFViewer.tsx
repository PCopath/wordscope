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
  const [pageWidth, setPageWidth] = useState<number>(800)
  const [documentKey, setDocumentKey] = useState<string>(book.pdf_url || '')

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
        // Mobil için: ekran genişliği - padding (32px)
        // Desktop için: maksimum 1000px, ama container genişliğine göre
        const width = window.innerWidth > 768 
          ? Math.min(1000, window.innerWidth - 80) 
          : window.innerWidth - 32
        setPageWidth(width)
      }
    }
    
    calculateWidth()
    window.addEventListener('resize', calculateWidth)
    
    return () => window.removeEventListener('resize', calculateWidth)
  }, [])

  const handleDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    try {
      setNumPages(numPages)
      setIsLoading(false)
      setError(null)
      onDocumentLoad(numPages)
    } catch (error) {
      console.error('Document load success error:', error)
      setError('PDF yüklenirken bir hata oluştu')
      setIsLoading(false)
      onError(error as Error)
    }
  }, [onDocumentLoad, onError])

  const handleDocumentLoadError = useCallback((error: Error) => {
    console.error('PDF yükleme hatası:', error)
    setError(error.message)
    setIsLoading(false)
    onError(error)
  }, [onError])

  const handlePageLoadSuccess = useCallback(async () => {
    try {
      // Text layer yüklenene kadar bekle
      const isReady = await waitForTextLayer(3000)
      
      if (isReady && searchTerm) {
        // Arama terimi varsa highlight yap
        setTimeout(() => {
          highlightTextInPDF(searchTerm, true)
        }, 100)
      }
    } catch (error) {
      console.error('Page load success error:', error)
      // Hata olsa bile devam et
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
    <div className="w-full max-w-5xl mx-auto px-4 md:px-6">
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
        
        <div className="w-full flex justify-center overflow-x-auto">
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
      
      {/* Sayfa bilgisi */}
      {numPages > 0 && (
        <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          Sayfa {currentPage} / {numPages}
        </div>
      )}
    </div>
  )
}
