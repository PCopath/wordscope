'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  RotateCcw, 
  Home, 
  CheckCircle, 
  XCircle, 
  BookOpen, 
  Clock,
  Target,
  TrendingUp
} from 'lucide-react';
import { QuizQuestion, QuizSession } from '@/types';
import { getQuizStats } from '@/lib/quiz-generator';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

interface QuizResultsProps {
  session: QuizSession;
  onRestart: () => void;
  onGoHome: () => void;
  onReviewWords: (words: QuizQuestion[]) => void;
}

export default function QuizResults({ 
  session, 
  onRestart, 
  onGoHome, 
  onReviewWords 
}: QuizResultsProps) {
  const [showDetails, setShowDetails] = useState(false);
  
  const stats = getQuizStats(session.questions, session.answers);
  const score = stats.score;
  const duration = session.completedAt 
    ? new Date(session.completedAt).getTime() - new Date(session.startedAt).getTime()
    : 0;
  const durationMinutes = Math.round(duration / 60000 * 10) / 10;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Mükemmel! 🎉';
    if (score >= 80) return 'Harika! 👏';
    if (score >= 70) return 'İyi iş! 👍';
    if (score >= 60) return 'Fena değil! 😊';
    if (score >= 50) return 'Daha iyisini yapabilirsin! 💪';
    return 'Tekrar çalışman gerekiyor! 📚';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return '🏆';
    if (score >= 60) return '🥈';
    return '🥉';
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="max-w-4xl mx-auto p-6"
    >
      <div className="space-y-6">
        {/* Main Results Card */}
        <motion.div
          variants={staggerItem}
          className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="text-6xl mb-4"
            >
              {getScoreIcon(score)}
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-foreground mb-2"
            >
              Quiz Tamamlandı!
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground"
            >
              {getScoreMessage(score)}
            </motion.p>
          </div>

          {/* Score Display */}
          <div className="p-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
              className="text-center mb-8"
            >
              <div className={`text-6xl font-bold ${getScoreColor(score)} mb-2`}>
                {score}%
              </div>
              <p className="text-lg text-muted-foreground">
                {stats.correct} / {stats.total} doğru
              </p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            >
              <motion.div
                variants={staggerItem}
                className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 text-center"
              >
                <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {stats.correct}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">Doğru</p>
              </motion.div>

              <motion.div
                variants={staggerItem}
                className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center"
              >
                <XCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {stats.wrong}
                </p>
                <p className="text-sm text-red-600 dark:text-red-400">Yanlış</p>
              </motion.div>

              <motion.div
                variants={staggerItem}
                className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center"
              >
                <Clock className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {durationMinutes}m
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-400">Süre</p>
              </motion.div>

              <motion.div
                variants={staggerItem}
                className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 text-center"
              >
                <Target className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {stats.total}
                </p>
                <p className="text-sm text-purple-600 dark:text-purple-400">Toplam</p>
              </motion.div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <motion.button
                onClick={onRestart}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Yeniden Başlat</span>
              </motion.button>

              {stats.wrongQuestions.length > 0 && (
                <motion.button
                  onClick={() => onReviewWords(stats.wrongQuestions)}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Yanlışları Tekrarla</span>
                </motion.button>
              )}

              <motion.button
                onClick={onGoHome}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Home className="w-4 h-4" />
                <span>Ana Sayfa</span>
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        {/* Detailed Results */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.7 }}
          className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border"
        >
          <div className="p-6 border-b border-border">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center justify-between w-full text-left"
            >
              <h3 className="text-lg font-semibold text-foreground">
                Detaylı Sonuçlar
              </h3>
              <motion.div
                animate={{ rotate: showDetails ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </motion.div>
            </button>
          </div>

          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="p-6 space-y-4"
              >
                {session.questions.map((question, index) => {
                  const userAnswer = session.answers[question.id];
                  const isCorrect = userAnswer === question.correctAnswer;
                  
                  return (
                    <motion.div
                      key={question.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-lg border ${
                        isCorrect 
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                          : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isCorrect 
                            ? 'bg-green-500 text-white' 
                            : 'bg-red-500 text-white'
                        }`}>
                          {index + 1}
                        </div>
                        
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground mb-2">
                            {question.question}
                          </p>
                          
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">Senin cevabın:</span>
                              <span className={`text-sm font-medium ${
                                isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                              }`}>
                                {userAnswer || 'Cevap verilmedi'}
                              </span>
                            </div>
                            
                            {!isCorrect && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">Doğru cevap:</span>
                                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                                  {question.correctAnswer}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
}
