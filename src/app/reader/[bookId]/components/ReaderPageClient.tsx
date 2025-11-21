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
          setError('Book not found')
          return
        }

        setBook(bookData)
      } catch {
        setError('An error occurred while loading the book')
      } finally {
        setLoading(false)
      }
    }

    loadBook()
  }, [bookId, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading book...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button 
            onClick={() => router.push('/')}
            className="bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90"
          >
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Book not found</p>
          <button 
            onClick={() => router.push('/')}
            className="bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90"
          >
            Return to Home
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
