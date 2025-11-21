'use client'

import { useState, useEffect } from 'react'
import { ChevronUp, ChevronDown, X } from 'lucide-react'

interface SearchOverlayProps {
  searchTerm: string
  currentMatchIndex: number
  totalMatches: number
  onPreviousMatch: () => void
  onNextMatch: () => void
  onClose: () => void
}

export default function SearchOverlay({
  searchTerm,
  currentMatchIndex,
  totalMatches,
  onPreviousMatch,
  onNextMatch,
  onClose
}: SearchOverlayProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(searchTerm.length > 0 && totalMatches > 0)
  }, [searchTerm, totalMatches])

  if (!isVisible) {
    return null
  }

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-card rounded-lg shadow-lg border border-border p-4 min-w-[300px]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-foreground">
              Search Results
            </span>
            <span className="text-xs text-muted-foreground">
              &ldquo;{searchTerm}&rdquo;
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-6 h-6 rounded hover:bg-muted transition-colors"
            aria-label="Close search"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {totalMatches > 0 ? (
              <>
                {currentMatchIndex + 1} / {totalMatches} results
              </>
            ) : (
              'No results found'
            )}
          </div>

          {totalMatches > 0 && (
            <div className="flex items-center space-x-1">
              <button
                onClick={onPreviousMatch}
                disabled={currentMatchIndex <= 0}
                className="flex items-center justify-center w-8 h-8 rounded bg-muted hover:bg-muted/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous result"
              >
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <button
                onClick={onNextMatch}
                disabled={currentMatchIndex >= totalMatches - 1}
                className="flex items-center justify-center w-8 h-8 rounded bg-muted hover:bg-muted/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Next result"
              >
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          )}
        </div>

        {/* Progress bar */}
        {totalMatches > 0 && (
          <div className="mt-3">
            <div className="w-full bg-muted rounded-full h-1">
              <div
                className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentMatchIndex + 1) / totalMatches) * 100}%`
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
