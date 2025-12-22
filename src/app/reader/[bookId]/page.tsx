import ReaderPageClient from './components/ReaderPageClient'

interface ReaderPageProps {
  params: Promise<{
    bookId: string
  }>
  searchParams: Promise<{
    page?: string
    highlight?: string
  }>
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
    <div className="min-h-screen bg-background overflow-x-hidden">
      <ReaderPageClient 
        bookId={bookId}
        initialPage={initialPage}
        initialHighlight={initialHighlight}
      />
    </div>
  )
}

export async function generateMetadata({ params }: { params: Promise<{ bookId: string }> }) {
  // Params'ı await ile al
  await params
  
  return {
    title: 'WordScopeAI Reader',
    description: 'Read your book with WordScopeAI'
  }
}
