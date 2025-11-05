'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { SavedWord, QuizSettings, QuizSession } from '@/types';
import { clientStorage } from '@/lib/db';
import { generateQuiz } from '@/lib/quiz-generator';
import { QuizSetup, QuizQuestion as QuizQuestionComponent, QuizResults } from '@/components/quiz';
import { fadeInUp, smoothTransition } from '@/lib/animations';
import { useAuth } from '@/context/AuthContext';
import { getNotebookWords } from '@/lib/supabase/saved-words';
import { createQuizSession, saveQuizAnswer, completeQuizSession } from '@/lib/supabase/quiz';

type QuizState = 'setup' | 'question' | 'results';

export default function QuizPage() {
  const [currentState, setCurrentState] = useState<QuizState>('setup');
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [, setQuizSettings] = useState<QuizSettings | null>(null);
  const [quizSession, setQuizSession] = useState<QuizSession | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const loadWords = async () => {
        console.log('🔍 Quiz: Loading words...', { user: !!user, userId: user?.id });
        
        if (user) {
          try {
            const words = await getNotebookWords(user.id);
            console.log('🔍 Quiz: Loaded words from Supabase:', words.length, words);
            setSavedWords(words);
          } catch (error) {
            console.error('❌ Quiz: Error loading words from Supabase:', error);
            // Fallback to localStorage if Supabase fails
            console.log('🔍 Quiz: Falling back to localStorage...');
            const words = clientStorage.getNotebookWords();
            console.log('🔍 Quiz: Loaded words from localStorage (fallback):', words.length, words);
            setSavedWords(words);
          }
        } else {
          // For non-authenticated users, use localStorage
          const words = clientStorage.getNotebookWords();
          console.log('🔍 Quiz: Loaded words from localStorage:', words.length, words);
          setSavedWords(words);
        }
      };
      
      loadWords();
    }
  }, [isClient, user]);

  const handleStartQuiz = async (settings: QuizSettings) => {
    console.log('🔍 QuizPage: handleStartQuiz called with:', { settings, savedWordsCount: savedWords.length });
    
    try {
      console.log('🔍 QuizPage: Generating quiz questions...');
      const questions = generateQuiz(savedWords, settings);
      console.log('✅ QuizPage: Quiz questions generated:', questions.length, questions);
      
      const session: QuizSession = {
        questions,
        currentQuestionIndex: 0,
        answers: {},
        score: 0,
        isCompleted: false,
        startedAt: new Date().toISOString()
      };
      
      console.log('🔍 QuizPage: Quiz session created:', session);
      
      // Create quiz session in Supabase if user is authenticated
      if (user) {
        try {
          console.log('🔍 QuizPage: Creating Supabase session...');
          
          // Add timeout to prevent hanging
          const supabasePromise = createQuizSession(user.id, settings);
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Supabase session creation timeout')), 5000)
          );
          
          const supabaseSession = await Promise.race([supabasePromise, timeoutPromise]) as { id: string };
          setCurrentSessionId(supabaseSession.id);
          console.log('✅ QuizPage: Supabase session created:', supabaseSession.id);
        } catch (error) {
          console.error('❌ QuizPage: Error creating quiz session:', error);
          console.log('🔍 QuizPage: Continuing with local session only');
          // Continue with local session if Supabase fails
        }
      }
      
      console.log('🔍 QuizPage: Setting quiz state...');
      setQuizSettings(settings);
      setQuizSession(session);
      setCurrentState('question');
      console.log('✅ QuizPage: Quiz state updated, transitioning to question state');
    } catch (error) {
      console.error('❌ QuizPage: Quiz oluşturma hatası:', error);
      alert('Quiz oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
    }
  };

  const handleAnswer = async (answer: string) => {
    if (!quizSession) return;

    const currentQuestion = quizSession.questions[quizSession.currentQuestionIndex];
    const newAnswers = {
      ...quizSession.answers,
      [currentQuestion.id]: answer
    };

    // Save answer to Supabase if user is authenticated and session exists
    if (user && currentSessionId) {
      try {
        const isCorrect = answer === currentQuestion.correctAnswer;
        // Add timeout to prevent hanging during quiz
        const savePromise = saveQuizAnswer(currentSessionId, currentQuestion, answer, isCorrect);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Save answer timeout')), 3000)
        );
        
        await Promise.race([savePromise, timeoutPromise]);
      } catch (error) {
        console.error('Error saving quiz answer:', error);
        // Continue with local session if Supabase fails
      }
    }

    const nextIndex = quizSession.currentQuestionIndex + 1;
    
    if (nextIndex >= quizSession.questions.length) {
      // Quiz completed
      const completedSession: QuizSession = {
        ...quizSession,
        answers: newAnswers,
        currentQuestionIndex: nextIndex,
        isCompleted: true,
        completedAt: new Date().toISOString()
      };
      
      // Calculate score
      const score = Object.entries(newAnswers).reduce((acc, [questionId, userAnswer]) => {
        const question = quizSession.questions.find(q => q.id === questionId);
        return acc + (question && userAnswer === question.correctAnswer ? 1 : 0);
      }, 0);

      // Complete quiz session in Supabase
      if (user && currentSessionId) {
        try {
          // Add timeout to prevent hanging during quiz completion
          const completePromise = completeQuizSession(currentSessionId, score);
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Complete quiz timeout')), 5000)
          );
          
          await Promise.race([completePromise, timeoutPromise]);
        } catch (error) {
          console.error('Error completing quiz session:', error);
        }
      }
      
      setQuizSession(completedSession);
      setCurrentState('results');
    } else {
      // Next question
      setQuizSession({
        ...quizSession,
        answers: newAnswers,
        currentQuestionIndex: nextIndex
      });
    }
  };

  const handleRestart = () => {
    setCurrentState('setup');
    setQuizSession(null);
    setQuizSettings(null);
    setCurrentSessionId(null);
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleReviewWords = () => {
    // For now, just restart the quiz with wrong words
    // In the future, this could create a new quiz with only wrong words
    handleRestart();
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show insufficient words message if we have loaded words and there are less than 4
  if (isClient && savedWords.length < 4) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={smoothTransition}
            className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-8 text-center"
          >
            <div className="text-6xl mb-6">📚</div>
            <h2 className="text-2xl font-bold text-foreground mb-4">
              {savedWords.length === 0 ? 'Hiç Kelime Yok' : 'Yetersiz Kelime Sayısı'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {savedWords.length === 0 
                ? 'Quiz başlatmak için önce kelime eklemeniz gerekiyor. Ana sayfaya gidip kitap yükleyerek kelime ekleyebilirsiniz.'
                : `Quiz başlatmak için en az 4 kelime gerekli. Şu anda ${savedWords.length} kelime var.`
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <motion.button
                onClick={handleGoHome}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Ana Sayfaya Dön</span>
              </motion.button>
              
              {savedWords.length === 0 && (
                <motion.button
                  onClick={() => {
                    // Add some test words for demo purposes (using deprecated wordString for backward compatibility)
                    const testWords: SavedWord[] = [
                      { wordString: 'beautiful', translation: 'güzel', bookTitle: 'Test Book', savedAt: new Date().toISOString(), occurrenceCount: 1 },
                      { wordString: 'amazing', translation: 'şaşırtıcı', bookTitle: 'Test Book', savedAt: new Date().toISOString(), occurrenceCount: 1 },
                      { wordString: 'wonderful', translation: 'harika', bookTitle: 'Test Book', savedAt: new Date().toISOString(), occurrenceCount: 1 },
                      { wordString: 'fantastic', translation: 'fantastik', bookTitle: 'Test Book', savedAt: new Date().toISOString(), occurrenceCount: 1 },
                      { wordString: 'excellent', translation: 'mükemmel', bookTitle: 'Test Book', savedAt: new Date().toISOString(), occurrenceCount: 1 }
                    ];
                    // Test words for development - no need to save to storage
                    setSavedWords(testWords);
                    console.log('✅ Test words added:', testWords);
                  }}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Test Kelimeleri Ekle</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>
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
        className="bg-white dark:bg-card border-b border-border sticky top-0 z-10"
      >
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.button
                onClick={handleGoHome}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </motion.button>
              <div className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-primary" />
                <h1 className="text-xl font-bold text-foreground">
                  🎯 Kelime Quiz&apos;i
                </h1>
              </div>
            </div>
            
            {quizSession && currentState === 'question' && (
              <div className="text-sm text-muted-foreground">
                Soru {quizSession.currentQuestionIndex + 1} / {quizSession.questions.length}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {currentState === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={smoothTransition}
            >
              <QuizSetup
                onStartQuiz={handleStartQuiz}
                selectedWords={savedWords}
              />
            </motion.div>
          )}

          {currentState === 'question' && quizSession && (
            <motion.div
              key="question"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={smoothTransition}
            >
              <QuizQuestionComponent
                question={quizSession.questions[quizSession.currentQuestionIndex]}
                questionNumber={quizSession.currentQuestionIndex + 1}
                totalQuestions={quizSession.questions.length}
                onAnswer={handleAnswer}
                timeLimit={30}
              />
            </motion.div>
          )}

          {currentState === 'results' && quizSession && (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={smoothTransition}
            >
              <QuizResults
                session={quizSession}
                onRestart={handleRestart}
                onGoHome={handleGoHome}
                onReviewWords={handleReviewWords}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
