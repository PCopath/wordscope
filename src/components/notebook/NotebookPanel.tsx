'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ExternalLink, ChevronUp, ChevronDown } from 'lucide-react';
import { SavedWord } from '@/types';
import { clientStorage } from '@/lib/db';
import { notebookEvents } from '@/lib/events';
import { useAuth } from '@/context/AuthContext';
import { getNotebookWords, removeWordFromNotebook } from '@/lib/supabase/saved-words';
import WordCard from './WordCard';
import { slideInLeft, slideInUp, fadeInUp, smoothTransition } from '@/lib/animations';

interface NotebookPanelProps {
  onSearchWord: (word: string) => void;
  bookTitle?: string;
}

export default function NotebookPanel({ onSearchWord, bookTitle }: NotebookPanelProps) {
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadWords = useCallback(async () => {
    if (isClient) {
      if (user) {
        // Load from Supabase for authenticated users
        try {
          const words = await getNotebookWords(user.id);
          const filteredWords = bookTitle 
            ? words.filter(word => word.bookTitle === bookTitle)
            : words;
          setSavedWords(filteredWords);
        } catch {
          // Fallback to localStorage
          const words = bookTitle 
            ? clientStorage.getBookWords(bookTitle)
            : clientStorage.getNotebookWords();
          setSavedWords(words);
        }
      } else {
        // Load from localStorage for non-authenticated users
        const words = bookTitle 
          ? clientStorage.getBookWords(bookTitle)
          : clientStorage.getNotebookWords();
        setSavedWords(words);
      }
    }
  }, [isClient, user, bookTitle]);

  useEffect(() => {
    loadWords();
  }, [isClient, bookTitle, user, loadWords]);

  useEffect(() => {
    if (isClient) {
      const cleanup = notebookEvents.listen((newWord) => {
        if (newWord) {
          // Instantly add the new word to state — no Supabase re-fetch needed
          setSavedWords(prev => {
            if (prev.some(w => w.id === newWord.id)) return prev; // avoid duplicate
            const shouldInclude = !bookTitle || newWord.bookTitle === bookTitle;
            return shouldInclude ? [newWord, ...prev] : prev;
          });
        } else {
          loadWords(); // full reload for delete/clear events
        }
      });
      return cleanup;
    }
  }, [isClient, loadWords, bookTitle]);

  const handleRemoveWord = async (savedWord: SavedWord) => {
    const wordText = savedWord.word?.word || savedWord.wordString || '';
    setSavedWords(prev => prev.filter(w => w !== savedWord));

    if (user && savedWord.id) {
      try {
        await removeWordFromNotebook(savedWord.id);
      } catch {
        loadWords();
      }
    } else {
      clientStorage.removeFromNotebook(wordText, savedWord.bookTitle);
    }
  };

  const handleViewAll = () => {
    window.location.href = '/notebook';
  };

  if (!isClient) {
    return null;
  }

  const displayWords = isExpanded ? savedWords : savedWords.slice(0, 3);
  const hasMoreWords = savedWords.length > 3;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={slideInLeft}
      transition={smoothTransition}
      className="hidden lg:block fixed left-4 top-1/2 transform -translate-y-1/2 w-80 max-h-[80vh] z-50"
    >
      <motion.div
        className="bg-card rounded-2xl shadow-xl border border-border overflow-hidden"
        whileHover={{ scale: 1.02 }}
        transition={smoothTransition}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">
                Notebook
              </h3>
            </div>
            <span className="text-sm text-muted-foreground bg-primary/10 px-2 py-1 rounded-full">
              {savedWords.length}
            </span>
          </div>
          
          {bookTitle && (
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {bookTitle}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {savedWords.length === 0 ? (
            <div className="py-8 flex flex-col items-center gap-3 text-center">
              <BookOpen className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                Click on a word while reading to save it here.
              </p>
            </div>
          ) : (
            <>
              <AnimatePresence>
                <motion.div
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  className="space-y-3"
                >
                  {displayWords.map((word, index) => {
                    const wordId = word.id || word.word?.id || `temp-${index}`;
                    return (
                      <motion.div
                        key={`${wordId}-${word.bookTitle}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <WordCard
                          word={word}
                          onRemove={handleRemoveWord}
                          onClick={() => onSearchWord(word.word?.word || word.wordString || '')}
                        />
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {hasMoreWords && (
                <motion.button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="w-full mt-3 p-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      {savedWords.length - 3} More
                    </>
                  )}
                </motion.button>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/30">
          <motion.button
            onClick={handleViewAll}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ExternalLink className="w-4 h-4" />
            <span>View All</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Mobile version - Bottom Sheet
export function NotebookPanelMobile({ onSearchWord, bookTitle }: NotebookPanelProps) {
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadWords = useCallback(async () => {
    if (isClient) {
      if (user) {
        // Load from Supabase for authenticated users
        try {
          const words = await getNotebookWords(user.id);
          const filteredWords = bookTitle 
            ? words.filter(word => word.bookTitle === bookTitle)
            : words;
          setSavedWords(filteredWords);
        } catch {
          // Fallback to localStorage
          const words = bookTitle 
            ? clientStorage.getBookWords(bookTitle)
            : clientStorage.getNotebookWords();
          setSavedWords(words);
        }
      } else {
        // Load from localStorage for non-authenticated users
        const words = bookTitle 
          ? clientStorage.getBookWords(bookTitle)
          : clientStorage.getNotebookWords();
        setSavedWords(words);
      }
    }
  }, [isClient, user, bookTitle]);

  useEffect(() => {
    loadWords();
  }, [isClient, bookTitle, user, loadWords]);

  useEffect(() => {
    if (isClient) {
      const cleanup = notebookEvents.listen((newWord) => {
        if (newWord) {
          setSavedWords(prev => {
            if (prev.some(w => w.id === newWord.id)) return prev;
            const shouldInclude = !bookTitle || newWord.bookTitle === bookTitle;
            return shouldInclude ? [newWord, ...prev] : prev;
          });
        } else {
          loadWords();
        }
      });
      return cleanup;
    }
  }, [isClient, loadWords, bookTitle]);

  const handleRemoveWord = async (savedWord: SavedWord) => {
    const wordText = savedWord.word?.word || savedWord.wordString || '';
    setSavedWords(prev => prev.filter(w => w !== savedWord));

    if (user && savedWord.id) {
      try {
        await removeWordFromNotebook(savedWord.id);
      } catch {
        loadWords();
      }
    } else {
      clientStorage.removeFromNotebook(wordText, savedWord.bookTitle);
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-shadow z-[60]"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <BookOpen className="w-6 h-6 mx-auto" />
        {savedWords.length > 0 && (
          <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {savedWords.length}
          </span>
        )}
      </motion.button>

      {/* Bottom Sheet */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 z-[55] lg:hidden"
            />
            
            {/* Sheet */}
            <motion.div
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={slideInUp}
              transition={smoothTransition}
              className="fixed bottom-0 left-0 right-0 bg-card rounded-t-2xl shadow-xl z-[60] lg:hidden max-h-[70vh]"
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1 bg-muted-foreground/30 rounded-full" />
              </div>

              {/* Header */}
              <div className="px-6 pb-4 border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-foreground">
                      Notebook
                    </h3>
                  </div>
                  <span className="text-sm text-muted-foreground bg-primary/10 px-2 py-1 rounded-full">
                    {savedWords.length}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-4 max-h-[50vh] overflow-y-auto">
                {savedWords.length === 0 ? (
                  <div className="py-8 flex flex-col items-center gap-3 text-center">
                    <BookOpen className="w-8 h-8 text-muted-foreground/40" />
                    <p className="text-sm text-muted-foreground">
                      Click on a word while reading to save it here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedWords.map((word, index) => {
                      const wordId = word.id || word.word?.id || `temp-${index}`;
                      return (
                        <motion.div
                          key={`${wordId}-${word.bookTitle}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <WordCard
                            word={word}
                            onRemove={handleRemoveWord}
                            onClick={(clickedWord) => {
                              const wordText = clickedWord.word?.word || clickedWord.wordString || '';
                              onSearchWord(wordText);
                              setIsOpen(false);
                            }}
                          />
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
