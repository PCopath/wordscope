import { HighlightedSegment, PageMatch } from '@/types'

/**
 * Metni sayfalara böler (\n ile ayrılmış)
 */
export function splitTextIntoPages(text: string): string[] {
  if (!text || text.trim().length === 0) {
    return []
  }
  
  return text.split('\n').filter(page => page.trim().length > 0)
}

/**
 * Text içindeki kelimeleri vurgular
 */
export function highlightWordsInText(text: string, searchTerm: string): HighlightedSegment[] {
  if (!searchTerm || searchTerm.trim().length === 0) {
    return [{ text, isHighlight: false, isActive: false }]
  }

  const segments: HighlightedSegment[] = []
  const regex = new RegExp(`\\b(${escapeRegExp(searchTerm)})\\b`, 'gi')
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    // Match'ten önceki text
    if (match.index > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, match.index),
        isHighlight: false,
        isActive: false
      })
    }

    // Match'i vurgula
    segments.push({
      text: match[0],
      isHighlight: true,
      isActive: false
    })

    lastIndex = match.index + match[0].length
  }

  // Kalan text
  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      isHighlight: false,
      isActive: false
    })
  }

  return segments.length > 0 ? segments : [{ text, isHighlight: false, isActive: false }]
}

/**
 * Text içindeki kelime pozisyonlarını bulur
 */
export function findWordPositions(text: string, word: string): PageMatch[] {
  if (!word || word.trim().length === 0) {
    return []
  }

  const pages = splitTextIntoPages(text)
  const matches: PageMatch[] = []
  const regex = new RegExp(`\\b(${escapeRegExp(word)})\\b`, 'gi')

  pages.forEach((pageText, pageIndex) => {
    const pageNumber = pageIndex + 1
    const positions: { start: number; end: number }[] = []
    let match

    while ((match = regex.exec(pageText)) !== null) {
      positions.push({
        start: match.index,
        end: match.index + match[0].length
      })
    }

    if (positions.length > 0) {
      matches.push({
        pageNumber,
        matchCount: positions.length,
        positions
      })
    }
  })

  return matches
}

/**
 * Aktif match'i vurgular (diğerlerini pasif yapar)
 */
export function setActiveMatch(segments: HighlightedSegment[], activeIndex: number): HighlightedSegment[] {
  return segments.map((segment, index) => ({
    ...segment,
    isActive: segment.isHighlight && index === activeIndex
  }))
}

/**
 * Regex özel karakterlerini escape eder
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Sayfa numarasını URL'den alır
 */
export function getPageFromUrl(searchParams: URLSearchParams): number {
  const page = searchParams.get('page')
  const pageNumber = page ? parseInt(page, 10) : 1
  return isNaN(pageNumber) || pageNumber < 1 ? 1 : pageNumber
}

/**
 * Highlight kelimesini URL'den alır
 */
export function getHighlightFromUrl(searchParams: URLSearchParams): string {
  return searchParams.get('highlight') || ''
}

/**
 * URL'i günceller (sayfa ve highlight için)
 */
export function updateReaderUrl(
  currentPath: string,
  page?: number,
  highlight?: string
): string {
  const url = new URL(currentPath, window.location.origin)
  
  if (page !== undefined) {
    url.searchParams.set('page', page.toString())
  }
  
  if (highlight !== undefined) {
    if (highlight) {
      url.searchParams.set('highlight', highlight)
    } else {
      url.searchParams.delete('highlight')
    }
  }
  
  return url.pathname + url.search
}

/**
 * Text içindeki cümleleri bulur (kelime arama için)
 */
export function findSentencesWithWord(text: string, word: string): { sentence: string; pageNumber: number }[] {
  if (!word || word.trim().length === 0) {
    return []
  }

  const results: { sentence: string; pageNumber: number }[] = []
  const pages = splitTextIntoPages(text)
  const wordLower = word.toLowerCase()

  pages.forEach((pageText, pageIndex) => {
    if (pageText.trim().length === 0) return
    
    const pageNumber = pageIndex + 1
    const sentences = pageText.split(/[.!?]+/)
    
    sentences.forEach(sentence => {
      const trimmedSentence = sentence.trim()
      if (trimmedSentence.length > 0 && trimmedSentence.toLowerCase().includes(wordLower)) {
        results.push({
          sentence: trimmedSentence,
          pageNumber: pageNumber
        })
      }
    })
  })
  
  return results
}

/**
 * Calculates percentage for progress bar
 */
export function calculateProgress(currentPage: number, totalPages: number): number {
  if (totalPages <= 0) return 0
  return Math.round((currentPage / totalPages) * 100)
}

/**
 * Sayfa numarasını formatlar
 */
export function formatPageNumber(page: number, total: number): string {
  return `Sayfa ${page} / ${total}`
}

/**
 * Dosya boyutunu formatlar
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
