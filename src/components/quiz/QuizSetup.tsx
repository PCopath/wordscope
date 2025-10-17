'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, BookOpen, AlertCircle } from 'lucide-react';
import { SavedWord, QuizSettings } from '@/types';
import { clientStorage } from '@/lib/db';
import { fadeInUp, smoothTransition } from '@/lib/animations';

interface QuizSetupProps {
  onStartQuiz: (settings: QuizSettings) => void;
  selectedWords?: SavedWord[];
}

export default function QuizSetup({ onStartQuiz, selectedWords }: QuizSetupProps) {
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [settings, setSettings] = useState<QuizSettings>({
    questionCount: 10,
    questionTypes: ['translation', 'definition'],
    selectedBooks: ['all'],
    difficulty: 'medium'
  });
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const words = selectedWords || clientStorage.getNotebookWords();
      console.log('🔍 QuizSetup: Setting saved words:', words.length, words);
      setSavedWords(words);
      
      // If no words are available, show a warning
      if (words.length === 0) {
        console.log('⚠️ QuizSetup: No words available for quiz');
      }
    }
  }, [isClient, selectedWords]);

  const getUniqueBooks = () => {
    const books = [...new Set(savedWords.map(word => word.bookTitle))];
    return books;
  };

  const handleStartQuiz = () => {
    console.log('🔍 QuizSetup: Starting quiz with:', { 
      savedWordsCount: savedWords.length, 
      settings, 
      savedWords 
    });
    
    if (savedWords.length < 4) {
      console.log('❌ QuizSetup: Not enough words:', savedWords.length);
      alert('Quiz başlatmak için en az 4 kelime gerekli!');
      return;
    }
    
    // Check if we have enough words for the selected question count
    const availableWords = settings.selectedBooks.includes('all') 
      ? savedWords 
      : savedWords.filter(word => settings.selectedBooks.includes(word.bookTitle));
    
    console.log('🔍 QuizSetup: Available words after filtering:', availableWords.length, availableWords);
    
    if (availableWords.length < 4) {
      console.log('❌ QuizSetup: Not enough words after filtering:', availableWords.length);
      alert('Seçilen kitaplarda yeterli kelime yok! En az 4 kelime gerekli.');
      return;
    }
    
    console.log('✅ QuizSetup: Starting quiz...');
    console.log('🔍 QuizSetup: Calling onStartQuiz with settings:', settings);
    try {
      onStartQuiz(settings);
      console.log('✅ QuizSetup: onStartQuiz called successfully');
    } catch (error) {
      console.error('❌ QuizSetup: Error calling onStartQuiz:', error);
    }
  };

  const handleQuestionCountChange = (count: number) => {
    setSettings(prev => ({
      ...prev,
      questionCount: Math.min(count, savedWords.length)
    }));
  };

  const handleQuestionTypeToggle = (type: 'translation' | 'definition' | 'usage') => {
    setSettings(prev => ({
      ...prev,
      questionTypes: prev.questionTypes.includes(type)
        ? prev.questionTypes.filter(t => t !== type)
        : [...prev.questionTypes, type]
    }));
  };

  const handleBookToggle = (bookTitle: string) => {
    setSettings(prev => ({
      ...prev,
      selectedBooks: prev.selectedBooks.includes(bookTitle)
        ? prev.selectedBooks.filter(b => b !== bookTitle)
        : [...prev.selectedBooks, bookTitle]
    }));
  };

  if (!isClient) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const availableWords = settings.selectedBooks.includes('all') 
    ? savedWords 
    : savedWords.filter(word => settings.selectedBooks.includes(word.bookTitle));

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="max-w-2xl mx-auto p-6"
    >
      <div className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Play className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            🎯 Quiz Ayarları
          </h2>
          <p className="text-muted-foreground">
            Kelime bilginizi test etmek için quiz ayarlarını yapın
          </p>
        </div>

        {/* Word Count Warning */}
        {savedWords.length < 4 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              <div>
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  Yetersiz Kelime Sayısı
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Quiz başlatmak için en az 4 kelime gerekli. Şu anda {savedWords.length} kelime var.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Settings */}
        <div className="space-y-6">
          {/* Question Count */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Soru Sayısı
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[5, 10, 15, 20].map(count => (
                <motion.button
                  key={count}
                  onClick={() => handleQuestionCountChange(count)}
                  className={`px-4 py-2 rounded-lg border transition-colors ${
                    settings.questionCount === count
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-input hover:bg-muted'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={count > savedWords.length}
                >
                  {count}
                </motion.button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Maksimum: {Math.min(20, savedWords.length)} soru
            </p>
          </div>

          {/* Question Types */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Soru Tipleri
            </label>
            <div className="space-y-2">
              {[
                { key: 'translation', label: 'Çeviri Soruları', desc: 'İngilizce → Türkçe' },
                { key: 'definition', label: 'Tanım Soruları', desc: 'Kelime tanımları' },
                { key: 'usage', label: 'Kullanım Soruları', desc: 'Cümle tamamlama' }
              ].map(({ key, label, desc }) => (
                <motion.label
                  key={key}
                  className="flex items-center gap-3 p-3 rounded-lg border border-input hover:bg-muted cursor-pointer"
                  whileHover={{ scale: 1.01 }}
                >
                  <input
                    type="checkbox"
                    checked={settings.questionTypes.includes(key as 'translation' | 'definition' | 'usage')}
                    onChange={() => handleQuestionTypeToggle(key as 'translation' | 'definition' | 'usage')}
                    className="w-4 h-4 text-primary border-input rounded focus:ring-primary/20"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </motion.label>
              ))}
            </div>
          </div>

          {/* Book Selection */}
          {getUniqueBooks().length > 1 && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Kitap Seçimi
              </label>
              <div className="space-y-2">
                <motion.label
                  className="flex items-center gap-3 p-3 rounded-lg border border-input hover:bg-muted cursor-pointer"
                  whileHover={{ scale: 1.01 }}
                >
                  <input
                    type="checkbox"
                    checked={settings.selectedBooks.includes('all')}
                    onChange={() => setSettings(prev => ({
                      ...prev,
                      selectedBooks: prev.selectedBooks.includes('all') ? [] : ['all']
                    }))}
                    className="w-4 h-4 text-primary border-input rounded focus:ring-primary/20"
                  />
                  <BookOpen className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Tüm Kitaplar</p>
                    <p className="text-xs text-muted-foreground">{savedWords.length} kelime</p>
                  </div>
                </motion.label>
                
                {getUniqueBooks().map(book => {
                  const bookWords = savedWords.filter(w => w.bookTitle === book);
                  return (
                    <motion.label
                      key={book}
                      className="flex items-center gap-3 p-3 rounded-lg border border-input hover:bg-muted cursor-pointer"
                      whileHover={{ scale: 1.01 }}
                    >
                      <input
                        type="checkbox"
                        checked={settings.selectedBooks.includes(book)}
                        onChange={() => handleBookToggle(book)}
                        className="w-4 h-4 text-primary border-input rounded focus:ring-primary/20"
                      />
                      <BookOpen className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-foreground truncate">{book}</p>
                        <p className="text-xs text-muted-foreground">{bookWords.length} kelime</p>
                      </div>
                    </motion.label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Zorluk Seviyesi
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'easy', label: 'Kolay', desc: '4 seçenek' },
                { key: 'medium', label: 'Orta', desc: '4 seçenek' },
                { key: 'hard', label: 'Zor', desc: '6 seçenek' }
              ].map(({ key, label, desc }) => (
                <motion.button
                  key={key}
                  onClick={() => setSettings(prev => ({ ...prev, difficulty: key as 'easy' | 'medium' | 'hard' }))}
                  className={`px-4 py-3 rounded-lg border transition-colors ${
                    settings.difficulty === key
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-input hover:bg-muted'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs opacity-75">{desc}</p>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Start Button */}
        <motion.button
          onClick={handleStartQuiz}
          disabled={savedWords.length < 4 || settings.questionTypes.length === 0}
          className="w-full mt-8 px-6 py-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          whileHover={{ scale: savedWords.length >= 4 && settings.questionTypes.length > 0 ? 1.02 : 1 }}
          whileTap={{ scale: savedWords.length >= 4 && settings.questionTypes.length > 0 ? 0.98 : 1 }}
        >
          <Play className="w-5 h-5" />
          <span>
            {savedWords.length < 4 
              ? `Quiz Başlat (${savedWords.length}/4 kelime)` 
              : settings.questionTypes.length === 0 
                ? 'Quiz Başlat (Soru tipi seçin)'
                : 'Quiz Başlat'
            }
          </span>
        </motion.button>

        {/* Stats */}
        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Kullanılabilir Kelime:</span>
            <span className="font-medium text-foreground">{availableWords.length}</span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-muted-foreground">Seçilen Soru Sayısı:</span>
            <span className="font-medium text-foreground">{settings.questionCount}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
