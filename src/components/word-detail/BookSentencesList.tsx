'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { BookOpen, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { SentenceWithPage } from '@/types';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

interface BookSentencesListProps {
  bookSentences: SentenceWithPage[];
  word: string;
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  bookId?: string; // Kitap ID'si reader'a yönlendirme için
  onShowInBook?: (pageNumber: number, word: string) => void; // Callback to show in main page PDF viewer
}

export default function BookSentencesList({ 
  bookSentences, 
  word, 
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
        className="bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          Sentences from Book
        </h3>
        <p className="text-muted-foreground text-center py-8">
          No sentences found in book for this word.
        </p>
      </motion.div>
    );
  }

  const highlightWord = (sentence: string, word: string) => {
    const regex = new RegExp(`\\b(${word})\\b`, 'gi');
    const parts = sentence.split(regex);
    
    return parts.map((part, index) => {
      if (part.toLowerCase() === word.toLowerCase()) {
        return (
          <mark 
            key={index} 
            className="bg-red-600 text-white italic px-1.5 py-0.5 border border-black inline-block relative"
            style={{
              clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)'
            }}
          >
            {part}
          </mark>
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
      className="bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          Sentences from Book
        </h3>
        
        {totalPages > 1 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Page {currentPage} / {totalPages}</span>
          </div>
        )}
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-4 mb-6"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={smoothTransition}
            className="space-y-4"
          >
            {bookSentences.map((sentenceData, index) => (
              <motion.div
                key={`${currentPage}-${index}`}
                variants={staggerItem}
                className="bg-card rounded-xl p-4 border border-border"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <FileText className="w-3 h-3 text-primary" />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-md">
                        Page {sentenceData.pageNumber}
                      </span>
                      {bookId && (
                        <motion.button
                          onClick={() => handleShowInBook(sentenceData.pageNumber)}
                          className="inline-flex items-center px-2 py-1 bg-success/20 dark:bg-success/30 text-success dark:text-success-foreground text-xs font-medium rounded-md hover:bg-success/30 dark:hover:bg-success/40 transition-colors min-h-[28px]"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          title="Show in book"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Show in Book</span>
                        </motion.button>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      {sentenceData.sentence.includes('\n') ? (
                        // Sentence with translation
                        sentenceData.sentence.split('\n').map((line, lineIndex) => (
                          <p 
                            key={lineIndex}
                            className={`leading-relaxed ${
                              lineIndex === 0 
                                ? 'text-foreground' 
                                : 'text-muted-foreground text-sm italic'
                            }`}
                          >
                            {lineIndex === 0 ? highlightWord(line, word) : line}
                          </p>
                        ))
                      ) : (
                        // English sentence only
                        <p className="text-foreground leading-relaxed">
                          {highlightWord(sentenceData.sentence, word)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-2"
        >
          <motion.button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </motion.button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const pageNum = i + 1;
              const isActive = pageNum === currentPage;
              
              return (
                <motion.button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-10 h-10 rounded-lg font-medium transition-colors min-h-[44px] ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-foreground'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {pageNum}
                </motion.button>
              );
            })}
          </div>

          <motion.button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
}
