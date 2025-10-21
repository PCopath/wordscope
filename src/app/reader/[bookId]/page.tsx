import { notFound, redirect } from 'next/navigation'
import { getBookWithSignedUrl } from '@/lib/supabase/books'
import { createClient } from '@/lib/supabase/server'
import ReaderClient from './components/ReaderClient'

interface ReaderPageProps {
  params: {
    bookId: string
  }
  searchParams: {
    page?: string
    highlight?: string
  }
}

export default async function ReaderPage({ params, searchParams }: ReaderPageProps) {
  const supabase = await createClient()
  
  // Kullanıcı authentication kontrolü
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    redirect('/login')
  }

  // Kitap bilgilerini al
  const book = await getBookWithSignedUrl(params.bookId, user.id)
  
  if (!book) {
    notFound()
  }

  // URL parametrelerini parse et
  const initialPage = searchParams.page ? parseInt(searchParams.page, 10) : 1
  const initialHighlight = searchParams.highlight || ''

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ReaderClient 
        book={book}
        initialPage={initialPage}
        initialHighlight={initialHighlight}
      />
    </div>
  )
}

export async function generateMetadata({ params }: { params: { bookId: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return {
      title: 'Giriş Gerekli - WordScope'
    }
  }

  const book = await getBookWithSignedUrl(params.bookId, user.id)
  
  return {
    title: book ? `${book.title} - WordScope Reader` : 'Kitap Bulunamadı - WordScope',
    description: book ? `${book.title} kitabını WordScope ile okuyun` : 'Aradığınız kitap bulunamadı'
  }
}
