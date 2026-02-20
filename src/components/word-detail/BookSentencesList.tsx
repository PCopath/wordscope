'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { SentenceWithPage } from '@/types';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';
import Highlighter from '@/components/ui/Highlighter';

interface BookSentencesListProps {
  bookSentences: SentenceWithPage[];
  word: string;
  wordTranslation?: string;
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  bookId?: string; // Kitap ID'si reader'a yönlendirme için
  onShowInBook?: (pageNumber: number, word: string) => void; // Callback to show in main page PDF viewer
}

export default function BookSentencesList({
  bookSentences,
  word,
  wordTranslation,
  currentPage,
  totalPages,
  onPageChange,
  bookId,
  onShowInBook
}: BookSentencesListProps) {
  const router = useRouter();

  const handleShowInBook = (pageNumber: number) => {
    // If callback comes from main page, use it
    if (onShowInBook) {
      onShowInBook(pageNumber, word);
      return;
    }
    
    // Otherwise, redirect to reader page
    if (bookId) {
      router.push(`/reader/${bookId}?page=${pageNumber}&highlight=${encodeURIComponent(word)}`);
    }
  };

  if (!bookSentences || bookSentences.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-background border-2 border-border mb-8"
      >
        <div className="border-b-2 border-border p-4 md:p-6 bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-foreground flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-background" />
            </div>
            <h3 className="text-base md:text-lg font-black uppercase tracking-tight">
              Sentences from Book
            </h3>
          </div>
        </div>
        <div className="p-8 md:p-12">
          <p className="text-muted-foreground text-center text-sm uppercase tracking-wide">
            No sentences found in book for this word.
          </p>
        </div>
      </motion.div>
    );
  }

  const highlightWord = (sentence: string, searchWord: string, allowSuffix = false) => {
    const escaped = searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Use Unicode-aware boundaries (\p{L} matches any Unicode letter, including Turkish chars)
    // allowSuffix=true: match the stem even when followed by letters (Turkish agglutinative suffixes)
    const pattern = allowSuffix
      ? `(?<![\\p{L}\\p{M}])(${escaped})`
      : `(?<![\\p{L}\\p{M}])(${escaped})(?![\\p{L}\\p{M}])`;
    const regex = new RegExp(pattern, 'giu');
    const parts = sentence.split(regex);

    return parts.map((part, index) => {
      if (part.toLowerCase() === searchWord.toLowerCase()) {
        return (
          <Highlighter key={index} color="orange">
            {part}
          </Highlighter>
        );
      }
      return part;
    });
  };

  const handlePageChange = (newPage: number) => {
    if (onPageChange && newPage >= 1 && newPage <= totalPages) {
      onPageChange(newPage);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-background border-2 border-border mb-8"
    >
      {/* Header Section */}
      <div className="border-b-2 border-border p-4 md:p-6 bg-muted/30">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-foreground flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-background" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black uppercase tracking-tight leading-tight">
                Sentences from Book
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground uppercase tracking-wide mt-1">
                {bookSentences.length} {bookSentences.length === 1 ? 'occurrence' : 'occurrences'}
              </p>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-wider">
              <span>{currentPage} / {totalPages}</span>
            </div>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="divide-y divide-border/30">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={smoothTransition}
            >
              {bookSentences.map((sentenceData, index) => {
                // Separate sentence and translation if they exist
                const parts = sentenceData.sentence.split('\n');
                const originalSentence = parts[0];
                const translation = parts[1] || null;

                return (
                  <motion.div
                    key={`${currentPage}-${index}`}
                    variants={staggerItem}
                    className="relative border-l-4 border-foreground bg-muted/20 hover:bg-muted/40 transition-colors group"
                  >
                    <div className="flex gap-4 p-4 md:p-5">
                      {/* Left: Page number box */}
                      <div className="flex-shrink-0 flex flex-col items-center gap-2">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-foreground text-background flex items-center justify-center text-sm md:text-base font-black">
                          {sentenceData.pageNumber}
                        </div>
                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                          PAGE
                        </span>
                      </div>

                      {/* Center: Content */}
                      <div className="flex-1 min-w-0 space-y-2.5 pt-1">
                        {/* Original sentence */}
                        <p className="text-foreground text-sm md:text-base leading-relaxed font-normal break-words">
                          {highlightWord(originalSentence, word)}
                        </p>
                        
                        {/* Translation if exists */}
                        {translation && (
                          <p className="text-muted-foreground text-xs md:text-sm leading-relaxed italic break-words">
                            {wordTranslation ? highlightWord(translation, wordTranslation, true) : translation}
                          </p>
                        )}
                      </div>

                      {/* Right: View button */}
                      {bookId && (
                        <div className="flex-shrink-0 flex items-start pt-1">
                          <motion.button
                            onClick={() => handleShowInBook(sentenceData.pageNumber)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 md:px-4 md:py-2.5 bg-foreground text-background text-xs font-bold uppercase tracking-wide hover:bg-accent hover:text-accent-foreground transition-colors touch-target whitespace-nowrap"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            title="Show in book"
                          >
                            <BookOpen className="w-3.5 h-3.5 md:w-4 md:h-4" />
                            <span className="hidden sm:inline">View</span>
                          </motion.button>
                        </div>
                      )}
                    </div>

                    {/* Divider line between entries */}
                    {index < bookSentences.length - 1 && (
                      <div className="absolute bottom-0 left-0 right-0 h-px bg-border/50" />
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Pagination Section */}
      {totalPages > 1 && (
        <div className="border-t-2 border-border p-4 md:p-6 bg-muted/30">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center gap-2"
          >
            <motion.button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex items-center gap-2 px-4 py-2.5 border-2 border-border bg-background hover:bg-foreground hover:text-background disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-background disabled:hover:text-foreground transition-colors touch-target font-bold uppercase text-xs tracking-wide"
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Prev</span>
            </motion.button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pageNum = i + 1;
                const isActive = pageNum === currentPage;

                return (
                  <motion.button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 md:w-12 md:h-12 border-2 font-black text-sm transition-colors touch-target ${
                      isActive
                        ? 'bg-foreground text-background border-foreground'
                        : 'bg-background text-foreground border-border hover:bg-muted'
                    }`}
                    whileHover={{ scale: isActive ? 1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {pageNum}
                  </motion.button>
                );
              })}
            </div>

            <motion.button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="flex items-center gap-2 px-4 py-2.5 border-2 border-border bg-background hover:bg-foreground hover:text-background disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-background disabled:hover:text-foreground transition-colors touch-target font-bold uppercase text-xs tracking-wide"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
