'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, Trash2, Download, Play, BookMarked, ChevronDown, FileText, FileJson, Target } from 'lucide-react';
import { SavedWord } from '@/types';
import { clientStorage } from '@/lib/db';
import { notebookEvents } from '@/lib/events';
import { useAuth } from '@/context/AuthContext';
import { getNotebookWords, removeWordFromNotebook } from '@/lib/supabase/saved-words';
import WordCard from '@/components/notebook/WordCard';
import WordDetailModal from '@/components/notebook/WordDetailModal';
import { fadeInUp } from '@/lib/animations';
import { Header } from '../components';

export default function NotebookPage() {
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [filteredWords, setFilteredWords] = useState<SavedWord[]>([]);
  const [selectedBook, setSelectedBook] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [selectedWord, setSelectedWord] = useState<SavedWord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Dropdown menüyü dışarı tıklandığında kapat
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showExportMenu]);

  const loadWords = useCallback(async () => {
    
    if (isClient) {
      if (user) {
        // Load from Supabase for authenticated users
        try {
          const words = await getNotebookWords(user.id);
          setSavedWords(words);
          setFilteredWords(words);
        } catch {
          // Fallback to localStorage
          const words = clientStorage.getNotebookWords();
          setSavedWords(words);
          setFilteredWords(words);
        }
      } else {
        // Load from localStorage for non-authenticated users
        const words = clientStorage.getNotebookWords();
        setSavedWords(words);
        setFilteredWords(words);
      }
    }
  }, [isClient, user]);

  useEffect(() => {
    loadWords();
  }, [isClient, user, loadWords]);

  useEffect(() => {
    if (isClient) {
      const cleanup = notebookEvents.listen(loadWords);
      return cleanup;
    }
  }, [isClient, loadWords]);

  useEffect(() => {
    let filtered = savedWords;

    // Filter by book
    if (selectedBook !== 'all') {
      filtered = filtered.filter(word => word.bookTitle === selectedBook);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(word => {
        const wordText = word.word?.word || word.wordString || '';
        const translation = word.word?.translation || word.translation || '';
        return wordText.toLowerCase().includes(searchTerm.toLowerCase()) ||
               translation.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    setFilteredWords(filtered);
  }, [savedWords, selectedBook, searchTerm]);

  const handleRemoveWord = async (word: string, bookTitle: string) => {
    if (user) {
      // Remove from Supabase for authenticated users
      try {
        await removeWordFromNotebook(user.id, word, bookTitle);
        setSavedWords(prev => prev.filter(w => {
          const wordText = w.word?.word || w.wordString || '';
          return !(wordText === word && w.bookTitle === bookTitle);
        }));
      } catch {
        // Fallback to localStorage
        clientStorage.removeFromNotebook(word, bookTitle);
        setSavedWords(prev => prev.filter(w => {
          const wordText = w.word?.word || w.wordString || '';
          return !(wordText === word && w.bookTitle === bookTitle);
        }));
      }
    } else {
      // Remove from localStorage for non-authenticated users
      clientStorage.removeFromNotebook(word, bookTitle);
      setSavedWords(prev => prev.filter(w => {
        const wordText = w.word?.word || w.wordString || '';
        return !(wordText === word && w.bookTitle === bookTitle);
      }));
    }
  };

  const handleWordClick = (word: SavedWord) => {
    setSelectedWord(word);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedWord(null);
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all words?')) {
      clientStorage.clearNotebook();
      setSavedWords([]);
      setFilteredWords([]);
    }
  };

  const handleExport = (format: 'csv' | 'txt' | 'json' = 'csv') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    if (format === 'csv') {
      // CSV format - Excel/Google Sheets uyumlu
      const headers = ['Word', 'Translation', 'Definition', 'Book', 'Occurrence Count', 'Saved Date', 'Example Sentence'];
      const rows = savedWords.map(word => {
        const wordText = word.word?.word || word.wordString || '';
        const translation = word.word?.translation || word.translation || '';
        const definition = word.word?.allDefinitions?.[0]?.definition || word.firstDefinition || '';
        const bookTitle = word.bookTitle || '';
        const occurrenceCount = word.occurrenceCount || 0;
        const savedAt = word.savedAt ? new Date(word.savedAt).toLocaleDateString('en-US') : '';
        // Önce kitap cümlesi, sonra AI cümleleri (ilk 2 tanesini al)
        const bookSentence = word.selectedBookSentence || word.quizBookSentence || '';
        const aiSentences = word.word?.aiExampleSentences || [];
        const aiSentencesText = Array.isArray(aiSentences) && aiSentences.length > 0 
          ? aiSentences.slice(0, 2).join(' | ') 
          : '';
        // Kitap cümlesi varsa onu kullan, yoksa AI cümlelerini ekle
        const exampleSentence = bookSentence 
          ? (aiSentencesText ? `${bookSentence} | AI: ${aiSentencesText}` : bookSentence)
          : aiSentencesText;
        
        // CSV için özel karakterleri escape et
        const escapeCSV = (str: string) => {
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        };
        
        return [
          escapeCSV(wordText),
          escapeCSV(translation),
          escapeCSV(definition),
          escapeCSV(bookTitle),
          occurrenceCount.toString(),
          savedAt,
          escapeCSV(exampleSentence)
        ].join(',');
      });
      
      content = [headers.join(','), ...rows].join('\n');
      filename = `wordscope-notebook-${new Date().toISOString().split('T')[0]}.csv`;
      mimeType = 'text/csv;charset=utf-8;';
    } else if (format === 'txt') {
      // TXT format - Okunabilir format
      content = `WordScope Notebook\n`;
      content += `Export Date: ${new Date().toLocaleDateString('en-US')}\n`;
      content += `Total Words: ${savedWords.length}\n`;
      content += `\n${'='.repeat(80)}\n\n`;
      
      savedWords.forEach((word, index) => {
        const wordText = word.word?.word || word.wordString || '';
        const translation = word.word?.translation || word.translation || '';
        const definition = word.word?.allDefinitions?.[0]?.definition || word.firstDefinition || '';
        const bookTitle = word.bookTitle || '';
        const occurrenceCount = word.occurrenceCount || 0;
        const savedAt = word.savedAt ? new Date(word.savedAt).toLocaleDateString('en-US') : '';
        // Önce kitap cümlesi, sonra AI cümleleri (ilk 2 tanesini al)
        const bookSentence = word.selectedBookSentence || word.quizBookSentence || '';
        const aiSentences = word.word?.aiExampleSentences || [];
        const aiSentencesText = Array.isArray(aiSentences) && aiSentences.length > 0 
          ? aiSentences.slice(0, 2).join(' | ') 
          : '';
        // Kitap cümlesi varsa onu kullan, yoksa AI cümlelerini ekle
        const exampleSentence = bookSentence 
          ? (aiSentencesText ? `${bookSentence} | AI: ${aiSentencesText}` : bookSentence)
          : aiSentencesText;
        
        content += `${index + 1}. ${wordText.toUpperCase()}\n`;
        content += `   Translation: ${translation}\n`;
        if (definition) {
          content += `   Definition: ${definition}\n`;
        }
        content += `   Book: ${bookTitle}\n`;
        content += `   Occurrence Count: ${occurrenceCount}\n`;
        if (savedAt) {
          content += `   Saved Date: ${savedAt}\n`;
        }
        if (exampleSentence) {
          content += `   Example: ${exampleSentence}\n`;
        }
        content += `\n${'-'.repeat(80)}\n\n`;
      });
      
      filename = `wordscope-notebook-${new Date().toISOString().split('T')[0]}.txt`;
      mimeType = 'text/plain;charset=utf-8;';
    } else {
      // JSON format (eski format)
      content = JSON.stringify(savedWords, null, 2);
      filename = `wordscope-notebook-${new Date().toISOString().split('T')[0]}.json`;
      mimeType = 'application/json';
    }

    // BOM ekle (UTF-8 için Excel uyumluluğu)
    if (format === 'csv') {
      const BOM = '\uFEFF';
      content = BOM + content;
    }

    const dataBlob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getUniqueBooks = () => {
    const books = [...new Set(savedWords.map(word => word.bookTitle))];
    return books;
  };

  const getTotalWords = () => savedWords.length;
  const getTotalOccurrences = () => savedWords.reduce((sum, word) => sum + word.occurrenceCount, 0);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Notebook Actions Toolbar */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-end gap-3 mb-6"
        >
          <div className="relative" ref={exportMenuRef}>
            <motion.button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 px-3 md:px-4 py-2.5 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 min-h-[44px]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Export"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline text-sm font-medium">Export</span>
              <ChevronDown className={`w-4 h-4 transition-transform hidden md:block ${showExportMenu ? 'rotate-180' : ''}`} />
            </motion.button>
            
            <AnimatePresence>
              {showExportMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-56 border-4 border-black bg-white z-50 py-1"
                >
                  <button
                    onClick={() => {
                      handleExport('csv');
                      setShowExportMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-black hover:text-white transition-all duration-150 text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <div className="flex flex-col">
                      <span className="font-medium">CSV (Excel)</span>
                      <span className="text-xs text-black/60">Excel/Sheets uyumlu</span>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => {
                      handleExport('txt');
                      setShowExportMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-black hover:text-white transition-all duration-150 text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <div className="flex flex-col">
                      <span className="font-medium">TXT (Metin)</span>
                      <span className="text-xs text-black/60">Readable format</span>
                    </div>
                  </button>
                  
                  <div className="border-t-2 border-black my-1" />
                  
                  <button
                    onClick={() => {
                      handleExport('json');
                      setShowExportMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-black hover:text-white transition-all duration-150 text-sm"
                  >
                    <FileJson className="w-4 h-4" />
                    <div className="flex flex-col">
                      <span className="font-medium">JSON</span>
                      <span className="text-xs text-black/60">Teknik format</span>
                    </div>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <motion.button
            onClick={handleClearAll}
            className="flex items-center gap-2 px-3 md:px-4 py-2.5 border-2 border-accent text-accent hover:bg-accent hover:text-white transition-all duration-150 min-h-[44px]"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Clear"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden md:inline text-sm font-medium">Clear</span>
          </motion.button>
        </motion.div>
        {/* Stats */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{getTotalWords()}</p>
                <p className="text-sm text-muted-foreground">Total Words</p>
              </div>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                <Search className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{getTotalOccurrences()}</p>
                <p className="text-sm text-muted-foreground">Total Occurrences</p>
              </div>
            </div>
          </div>
          
          <div className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                <BookMarked className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{getUniqueBooks().length}</p>
                <p className="text-sm text-muted-foreground">Number of Books</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl p-6 border border-border mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search words..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-black rounded-lg focus:ring-2 focus:ring-black/20 focus:border-black outline-none bg-background text-foreground"
                />
              </div>
            </div>
            
            <div className="md:w-64">
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="w-full px-4 py-3 border-2 border-black rounded-lg focus:ring-2 focus:ring-black/20 focus:border-black outline-none bg-background text-foreground"
              >
                <option value="all">All Books</option>
                {getUniqueBooks().map(book => (
                  <option key={book} value={book}>{book}</option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Words Grid */}
        {filteredWords.length === 0 ? (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-2xl p-12 border border-border text-center"
          >
            <div className="mb-4">
              <BookOpen className="w-16 h-16 text-muted-foreground mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {savedWords.length === 0 ? 'No words saved yet' : 'No search results found'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {savedWords.length === 0 
                ? 'Start searching and saving words on the home page'
                : 'Try a different search term'
              }
            </p>
            <motion.button
              onClick={() => window.location.href = '/'}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Return to Home
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWords.map((word, index) => {
              const wordId = word.id || word.word?.id || `temp-${index}`;
              return (
                <div
                  key={`${wordId}-${word.bookTitle}`}
                  className="relative"
                >
                  <WordCard
                    word={word}
                    onRemove={handleRemoveWord}
                    onClick={handleWordClick}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Quiz Section Placeholder */}
        {savedWords.length > 0 && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ delay: 0.4 }}
            className="mt-12 bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-2xl p-8 border border-primary/20 relative z-0"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Play className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2 flex items-center gap-2 justify-center">
                <Target className="w-5 h-5 text-primary" />
                Quiz and Flashcard
              </h3>
              <p className="text-muted-foreground mb-6">
                Take quizzes with your saved words and reinforce your learning
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <motion.button
                  onClick={() => {
                    if (savedWords.length < 4) {
                      alert('At least 4 words are required to start the quiz. Currently there are ' + savedWords.length + ' words.');
                      return;
                    }
                    window.location.href = '/quiz';
                  }}
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Start Quiz
                </motion.button>
                <motion.button
                  className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Flashcard Mode
                </motion.button>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Flashcard mode coming soon
              </p>
            </div>
          </motion.div>
        )}
      </main>

      {/* Word Detail Modal */}
      <WordDetailModal
        word={selectedWord}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
