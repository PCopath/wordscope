import { notFound } from 'next/navigation'
import ReaderPageClient from './components/ReaderPageClient'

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
  // Params'ı await ile al
  const { bookId } = await params
  
  // SearchParams'ı await ile al
  const awaitedSearchParams = await searchParams

  // URL parametrelerini parse et - güvenli parse
  let initialPage = 1
  if (awaitedSearchParams.page) {
    const parsedPage = parseInt(awaitedSearchParams.page, 10)
    if (!isNaN(parsedPage) && parsedPage > 0) {
      initialPage = parsedPage
    }
  }
  
  const initialHighlight = awaitedSearchParams.highlight || ''

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ReaderPageClient 
        bookId={bookId}
        initialPage={initialPage}
        initialHighlight={initialHighlight}
      />
    </div>
  )
}

export async function generateMetadata({ params }: { params: { bookId: string } }) {
  // Params'ı await ile al
  const { bookId } = await params
  
  return {
    title: 'WordScope Reader',
    description: 'Kitabınızı WordScope ile okuyun'
  }
}
