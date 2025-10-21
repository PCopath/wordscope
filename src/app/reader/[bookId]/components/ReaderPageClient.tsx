'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getBookWithSignedUrl } from '@/lib/supabase/books'
import { createClient } from '@/lib/supabase/client'
import { Book } from '@/types/supabase'
import ReaderClient from './ReaderClient'

interface ReaderPageClientProps {
  bookId: string
  initialPage: number
  initialHighlight: string
}

export default function ReaderPageClient({ bookId, initialPage, initialHighlight }: ReaderPageClientProps) {
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const loadBook = async () => {
      try {
        const supabase = createClient()
        
        // Kullanıcı authentication kontrolü
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        
        if (authError || !user) {
          router.push('/login')
          return
        }

        // Kitap bilgilerini al (client-side)
        const bookData = await getBookWithSignedUrl(bookId, user.id)
        
        if (!bookData) {
          setError('Kitap bulunamadı')
          return
        }

        setBook(bookData)
      } catch (err) {
        console.error('Kitap yüklenirken hata oluştu:', err)
        setError('Kitap yüklenirken hata oluştu')
      } finally {
        setLoading(false)
      }
    }

    loadBook()
  }, [bookId, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Kitap yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Kitap bulunamadı</p>
          <button 
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    )
  }

  return (
    <ReaderClient 
      book={book}
      initialPage={initialPage}
      initialHighlight={initialHighlight}
    />
  )
}
