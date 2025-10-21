import { PageMatch } from '@/types'

/**
 * PDF text layer'da kelime vurgulama için CSS class'ları
 */
export const HIGHLIGHT_CLASSES = {
  active: 'pdf-highlight-active',
  passive: 'pdf-highlight-passive'
} as const

/**
 * PDF text layer'da highlight CSS'lerini ekler
 */
export function addHighlightStyles(): void {
  if (typeof document === 'undefined') return

  const styleId = 'pdf-highlight-styles'
  if (document.getElementById(styleId)) return

  const style = document.createElement('style')
  style.id = styleId
  style.textContent = `
    .${HIGHLIGHT_CLASSES.active} {
      background-color: rgba(255, 165, 0, 0.5) !important;
      border: 2px solid orange !important;
      border-radius: 2px !important;
    }
    
    .${HIGHLIGHT_CLASSES.passive} {
      background-color: rgba(255, 255, 0, 0.3) !important;
      border-radius: 2px !important;
    }
  `
  
  document.head.appendChild(style)
}

/**
 * PDF text layer'da tüm highlight'ları temizler
 */
export function clearAllHighlights(): void {
  if (typeof document === 'undefined') return

  const activeElements = document.querySelectorAll(`.${HIGHLIGHT_CLASSES.active}`)
  const passiveElements = document.querySelectorAll(`.${HIGHLIGHT_CLASSES.passive}`)
  
  activeElements.forEach(el => {
    el.classList.remove(HIGHLIGHT_CLASSES.active)
  })
  
  passiveElements.forEach(el => {
    el.classList.remove(HIGHLIGHT_CLASSES.passive)
  })
}

/**
 * PDF text layer'da belirli bir kelimeyi vurgular
 */
export function highlightTextInPDF(searchTerm: string, isActive: boolean = false): void {
  if (typeof document === 'undefined' || !searchTerm) return

  clearAllHighlights()
  addHighlightStyles()

  const textLayer = document.querySelector('.react-pdf__Page__textContent')
  if (!textLayer) return

  const textNodes = getTextNodes(textLayer)
  const regex = new RegExp(`\\b(${escapeRegExp(searchTerm)})\\b`, 'gi')
  
  textNodes.forEach((node, index) => {
    if (node.textContent && regex.test(node.textContent)) {
      const span = node.parentElement
      if (span) {
        const className = isActive ? HIGHLIGHT_CLASSES.active : HIGHLIGHT_CLASSES.passive
        span.classList.add(className)
      }
    }
  })
}

/**
 * PDF'de belirli bir match'e scroll yapar
 */
export function scrollToHighlight(matchIndex: number): void {
  if (typeof document === 'undefined') return

  const activeHighlights = document.querySelectorAll(`.${HIGHLIGHT_CLASSES.active}`)
  const targetHighlight = activeHighlights[matchIndex]
  
  if (targetHighlight) {
    targetHighlight.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    })
  }
}

/**
 * PDF text layer'daki tüm text node'larını bulur
 */
function getTextNodes(element: Element): Text[] {
  const textNodes: Text[] = []
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    null
  )
  
  let node
  while (node = walker.nextNode()) {
    if (node.textContent && node.textContent.trim().length > 0) {
      textNodes.push(node as Text)
    }
  }
  
  return textNodes
}

/**
 * PDF'deki tüm eşleşmeleri bulur (text layer'dan)
 */
export function getTextMatchesFromPDF(searchTerm: string): PageMatch[] {
  if (typeof document === 'undefined' || !searchTerm) {
    return []
  }

  const matches: PageMatch[] = []
  const textLayer = document.querySelector('.react-pdf__Page__textContent')
  
  if (!textLayer) return matches

  const textNodes = getTextNodes(textLayer)
  const regex = new RegExp(`\\b(${escapeRegExp(searchTerm)})\\b`, 'gi')
  const positions: { start: number; end: number }[] = []
  
  let currentPage = 1 // PDF'de tek sayfa görünür, bu yüzden 1
  let totalText = ''
  
  textNodes.forEach(node => {
    if (node.textContent) {
      totalText += node.textContent
    }
  })
  
  let match
  while ((match = regex.exec(totalText)) !== null) {
    positions.push({
      start: match.index,
      end: match.index + match[0].length
    })
  }
  
  if (positions.length > 0) {
    matches.push({
      pageNumber: currentPage,
      matchCount: positions.length,
      positions
    })
  }
  
  return matches
}

/**
 * PDF'de arama yaparken sonuç sayısını döndürür
 */
export function getSearchResultCount(searchTerm: string): number {
  if (!searchTerm) return 0
  
  const matches = getTextMatchesFromPDF(searchTerm)
  return matches.reduce((total, match) => total + match.matchCount, 0)
}

/**
 * PDF'de belirli bir pozisyona scroll yapar
 */
export function scrollToPosition(position: { start: number; end: number }): void {
  if (typeof document === 'undefined') return

  const textLayer = document.querySelector('.react-pdf__Page__textContent')
  if (!textLayer) return

  const textNodes = getTextNodes(textLayer)
  let currentPosition = 0
  
  for (const node of textNodes) {
    const nodeLength = node.textContent?.length || 0
    
    if (currentPosition + nodeLength >= position.start) {
      // Bu node'da hedef pozisyon var
      const span = node.parentElement
      if (span) {
        span.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
        break
      }
    }
    
    currentPosition += nodeLength
  }
}

/**
 * Regex özel karakterlerini escape eder
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * PDF text layer'ın yüklenip yüklenmediğini kontrol eder
 */
export function isTextLayerReady(): boolean {
  if (typeof document === 'undefined') return false
  return !!document.querySelector('.react-pdf__Page__textContent')
}

/**
 * Text layer yüklenene kadar bekler
 */
export function waitForTextLayer(timeout: number = 5000): Promise<boolean> {
  return new Promise((resolve) => {
    if (isTextLayerReady()) {
      resolve(true)
      return
    }
    
    const startTime = Date.now()
    const checkInterval = setInterval(() => {
      if (isTextLayerReady()) {
        clearInterval(checkInterval)
        resolve(true)
      } else if (Date.now() - startTime > timeout) {
        clearInterval(checkInterval)
        resolve(false)
      }
    }, 100)
  })
}
