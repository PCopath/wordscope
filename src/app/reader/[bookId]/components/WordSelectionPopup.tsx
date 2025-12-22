'use client'

import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { Search, X } from 'lucide-react'

interface WordSelectionPopupProps {
  selectedText: string
  position: { x: number; y: number } | null
  onSearch: (word: string) => void
  onClose: () => void
  isSearching?: boolean
}

export default function WordSelectionPopup({
  selectedText,
  position,
  onSearch,
  onClose,
  isSearching = false
}: WordSelectionPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const [adjustedPosition, setAdjustedPosition] = useState<{ x: number; y: number } | null>(null)
  const [showAbove, setShowAbove] = useState(false)

  // Calculate and adjust position after render
  useLayoutEffect(() => {
    if (!position || !popupRef.current) {
      setAdjustedPosition(null)
      return
    }

    const popup = popupRef.current
    const rect = popup.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    // Position is already in absolute coordinates (includes scrollY)
    // Convert to fixed positioning (viewport-relative)
    let x = position.x
    let y = position.y - window.scrollY // Convert to viewport-relative

    // Adjust horizontal position to stay within viewport
    const halfWidth = rect.width / 2
    if (x + halfWidth > viewportWidth - 16) {
      x = viewportWidth - halfWidth - 16
    }
    if (x - halfWidth < 16) {
      x = halfWidth + 16
    }

    // Check if popup would go below viewport
    const popupHeight = rect.height
    if (y + popupHeight > viewportHeight - 16) {
      // Show above the selection instead
      // Go back to original position and subtract popup height + selection height (approx 30px)
      y = position.y - window.scrollY - popupHeight - 30
      setShowAbove(true)
    } else {
      setShowAbove(false)
    }

    // Make sure it doesn't go above viewport
    if (y < 16) {
      y = 16
    }

    setAdjustedPosition({ x, y })
  }, [position])

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    const handleScroll = () => {
      onClose()
    }

    // Small delay to prevent immediate close on selection
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('scroll', handleScroll, true)
    }, 100)

    return () => {
      clearTimeout(timeoutId)
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('scroll', handleScroll, true)
    }
  }, [onClose])

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!position || !selectedText) return null

  // Clean the selected text - get first word if multiple words
  const cleanedText = selectedText.trim()
  const words = cleanedText.split(/\s+/)
  const wordToSearch = words.length === 1 ? cleanedText : words[0]

  const handleSearch = () => {
    if (wordToSearch && !isSearching) {
      onSearch(wordToSearch)
      onClose()
    }
  }

  // Use position directly initially, then adjusted position after calculation
  const displayX = adjustedPosition?.x ?? position.x
  const displayY = adjustedPosition?.y ?? (position.y - window.scrollY)

  return (
    <div
      ref={popupRef}
      className="fixed z-[9999] animate-in fade-in zoom-in-95 duration-150"
      style={{
        left: displayX,
        top: displayY,
        transform: 'translateX(-50%)',
      }}
    >
      {/* Arrow indicator - top (when showing below selection) */}
      {!showAbove && (
        <div className="absolute left-1/2 -translate-x-1/2 -top-2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-border">
          <div className="absolute -left-[7px] top-[1px] w-0 h-0 border-l-[7px] border-r-[7px] border-b-[7px] border-l-transparent border-r-transparent border-b-card" />
        </div>
      )}

      <div className="bg-card border border-border rounded-lg shadow-xl p-2 flex items-center gap-2">
        {/* Selected word display */}
        <div className="px-3 py-1.5 bg-muted rounded-md max-w-[150px] truncate text-sm font-medium text-foreground">
          {wordToSearch}
        </div>

        {/* Search button */}
        <button
          onClick={handleSearch}
          disabled={isSearching}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
          title="Search this word"
        >
          {isSearching ? (
            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">Search</span>
        </button>

        {/* Close button */}
        <button
          onClick={onClose}
          className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Arrow indicator - bottom (when showing above selection) */}
      {showAbove && (
        <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-border">
          <div className="absolute -left-[7px] -top-[8px] w-0 h-0 border-l-[7px] border-r-[7px] border-t-[7px] border-l-transparent border-r-transparent border-t-card" />
        </div>
      )}
    </div>
  )
}
