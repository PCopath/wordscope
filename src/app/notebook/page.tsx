'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Search, Trash2, Download, Play, BookMarked } from 'lucide-react';
import Image from 'next/image';
import { SavedWord } from '@/types';
import { clientStorage } from '@/lib/db';
import { notebookEvents } from '@/lib/events';
import { useAuth } from '@/context/AuthContext';
import { getNotebookWords, removeWordFromNotebook } from '@/lib/supabase/saved-words';
import WordCard from '@/components/notebook/WordCard';
import { fadeInUp, smoothTransition } from '@/lib/animations';

export default function NotebookPage() {
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [filteredWords, setFilteredWords] = useState<SavedWord[]>([]);
  const [selectedBook, setSelectedBook] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isClient, setIsClient] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadWords = useCallback(async () => {
    console.log('📚 Notebook: loadWords çağrıldı, isClient:', isClient, 'user:', user?.id);
    
    if (isClient) {
      if (user) {
        // Load from Supabase for authenticated users
        try {
          console.log('📚 Notebook: Supabase\'den kelimeler yükleniyor...');
          const words = await getNotebookWords(user.id);
          console.log('📚 Notebook: Supabase\'den yüklenen kelimeler:', words.length);
          console.log('📚 Notebook: Kelimeler detayı:', words);
          setSavedWords(words);
          setFilteredWords(words);
        } catch (error) {
          console.error('❌ Error loading words from Supabase:', error);
          console.error('❌ Error details:', error);
          // Fallback to localStorage
          console.log('📚 Notebook: localStorage\'dan fallback yapılıyor...');
          const words = clientStorage.getNotebookWords();
          console.log('📚 Notebook: localStorage\'dan yüklenen kelimeler:', words.length);
          setSavedWords(words);
          setFilteredWords(words);
        }
      } else {
        // Load from localStorage for non-authenticated users
        console.log('📚 Notebook: localStorage\'dan kelimeler yükleniyor...');
        const words = clientStorage.getNotebookWords();
        console.log('📚 Notebook: localStorage\'dan yüklenen kelimeler:', words.length);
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
      } catch (error) {
        console.error('Error removing word from Supabase:', error);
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

  const handleSearchWord = (word: string) => {
    // Navigate back to main page with search
    window.location.href = `/?search=${encodeURIComponent(word)}`;
  };

  const handleClearAll = () => {
    if (confirm('Tüm kelimeleri silmek istediğinizden emin misiniz?')) {
      clientStorage.clearNotebook();
      setSavedWords([]);
      setFilteredWords([]);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(savedWords, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wordscope-notebook.json';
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
      {/* Header */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-white/80 dark:bg-card/80 backdrop-blur-md shadow-sm border-b border-border sticky top-0 z-20"
      >
        <div className="max-w-6xl mx-auto px-4 py-4 md:py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <motion.h1 
                className="text-2xl md:text-3xl font-bold text-foreground flex items-center cursor-pointer"
                whileHover={{ scale: 1.02 }}
                onClick={() => window.location.href = '/'}
                title="Ana sayfaya dön"
              >
                <Image
                  src="/android-chrome-512x512.png"
                  alt="WordScope"
                  width={56}
                  height={56}
                  className="w-14 h-14 md:w-20 md:h-20 -mr-1"
                />
                WordScope
              </motion.h1>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Kelime Defteri - Kaydettiğiniz kelimeleri yönetin ve çalışın
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <motion.button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Download className="w-4 h-4" />
                <span>Dışa Aktar</span>
              </motion.button>
              
              <motion.button
                onClick={handleClearAll}
                className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Trash2 className="w-4 h-4" />
                <span>Temizle</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-white dark:bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{getTotalWords()}</p>
                <p className="text-sm text-muted-foreground">Toplam Kelime</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                <Search className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{getTotalOccurrences()}</p>
                <p className="text-sm text-muted-foreground">Toplam Geçiş</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                <BookMarked className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{getUniqueBooks().length}</p>
                <p className="text-sm text-muted-foreground">Kitap Sayısı</p>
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
          className="bg-white dark:bg-card rounded-2xl p-6 border border-border mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Kelime ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-background text-foreground"
                />
              </div>
            </div>
            
            <div className="md:w-64">
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-background text-foreground"
              >
                <option value="all">Tüm Kitaplar</option>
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
            className="bg-white dark:bg-card rounded-2xl p-12 border border-border text-center"
          >
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {savedWords.length === 0 ? 'Henüz kelime kaydedilmedi' : 'Arama sonucu bulunamadı'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {savedWords.length === 0 
                ? 'Ana sayfada kelime arayıp kaydetmeye başlayın'
                : 'Farklı bir arama terimi deneyin'
              }
            </p>
            <motion.button
              onClick={() => window.location.href = '/'}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Ana Sayfaya Dön
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWords.map((word, index) => {
              // Get word ID for key
              const wordId = word.id || word.word?.id || `temp-${index}`;
              return (
                <div
                  key={`${wordId}-${word.bookTitle}`}
                  className="relative"
                >
                  <WordCard
                    word={word}
                    onRemove={handleRemoveWord}
                    onSearch={handleSearchWord}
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
              <h3 className="text-xl font-semibold text-foreground mb-2">
                🎯 Quiz ve Flashcard
              </h3>
              <p className="text-muted-foreground mb-6">
                Kaydettiğiniz kelimelerle quiz yapın ve öğrenmenizi pekiştirin
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <motion.button
                  onClick={() => {
                    if (savedWords.length < 4) {
                      alert('Quiz başlatmak için en az 4 kelime gerekli. Şu anda ' + savedWords.length + ' kelime var.');
                      return;
                    }
                    window.location.href = '/quiz';
                  }}
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Quiz Başlat
                </motion.button>
                <motion.button
                  className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Flashcard Modu
                </motion.button>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Flashcard modu yakında eklenecek
              </p>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
