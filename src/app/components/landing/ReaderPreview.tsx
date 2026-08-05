'use client';

import { Check } from 'lucide-react';

/**
 * ReaderPreview Component - Swiss International Style
 * 
 * Displays a mock reader interface showing:
 * - Reading text with highlighted word
 * - Definition popup card
 * - Save status indicator
 * 
 * Design principles:
 * - Strictly rectangular (no rounded corners)
 * - Black borders, white backgrounds
 * - Swiss typography (Inter, uppercase labels)
 * - Minimal color palette (black, white, accent red)
 */
export default function ReaderPreview() {
  return (
    <div className="relative w-full bg-white border-4 border-black">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 swiss-grid-pattern opacity-30" />

      <div className="relative z-10 p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6">
        {/* Reading Text Section */}
        <div>
          <p className="swiss-body text-sm md:text-base lg:text-lg leading-relaxed text-black">
            The{' '}
            <span className="bg-accent/15 px-2 py-1 border-2 border-accent font-bold text-black">
              serendipitous
            </span>
            {' '}discovery changed everything. Through dedication and perseverance, they achieved remarkable success.
          </p>
        </div>

        {/* Definition Popup Card - Swiss Style */}
        <div className="bg-white border-4 border-black p-4 md:p-6 space-y-3 md:space-y-4">
          {/* Word Header */}
          <div className="space-y-1">
            <h3 className="swiss-heading-sm md:swiss-heading-md text-black uppercase">
              serendipitous
            </h3>
            <p className="swiss-label text-black/60 text-xs">
              /serən&apos;dipitəs/
            </p>
          </div>

          {/* Definition */}
          <div className="space-y-2 pt-3 border-t-4 border-black">
            <div className="flex flex-col sm:flex-row sm:items-start gap-2">
              <span className="swiss-label text-accent flex-shrink-0 font-bold text-xs md:text-sm">
                adjective:
              </span>
              <p className="swiss-body text-xs md:text-sm text-black">
                occurring or discovered by chance in a happy or beneficial way.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t-4 border-black">
            <button className="swiss-label bg-accent text-white px-4 py-2 border-4 border-accent hover:bg-black hover:border-black transition-all duration-150 min-h-[44px] text-xs">
              SAVE
            </button>
            <button className="swiss-label bg-white text-black px-4 py-2 border-4 border-black hover:bg-black hover:text-white transition-all duration-150 min-h-[44px] text-xs">
              EXAMPLES
            </button>
          </div>
        </div>

        {/* Status Badge - Bottom Left */}
        <div className="relative mt-4 md:absolute md:bottom-4 md:left-4 lg:bottom-6 lg:left-6">
          <div className="bg-muted border-4 border-black px-3 py-2 flex items-center gap-2">
            <div className="w-5 h-5 bg-accent border-2 border-black flex items-center justify-center flex-shrink-0">
              <Check className="w-3 h-3 text-white" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="swiss-label text-black font-bold text-xs">Demo</span>
              <span className="swiss-label text-black/60 text-xs">Words</span>
              <span className="swiss-label text-black/60 text-xs">Saved</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

