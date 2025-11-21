'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock, BookOpen, RotateCw, Pencil, HelpCircle } from 'lucide-react';
import { QuizQuestion as QuizQuestionType } from '@/types';
import { fadeInUp, smoothTransition } from '@/lib/animations';

interface QuizQuestionProps {
  question: QuizQuestionType;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string) => void;
  timeLimit?: number; // in seconds
}

export default function QuizQuestion({ 
  question, 
  questionNumber, 
  totalQuestions, 
  onAnswer,
  timeLimit = 30 
}: QuizQuestionProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    setTimeLeft(timeLimit);
    setSelectedAnswer('');
    setIsAnswered(false);
    setShowFeedback(false);
  }, [question.id, timeLimit]);

  const handleAnswer = useCallback((answer: string) => {
    if (isAnswered) return;
    
    setSelectedAnswer(answer);
    setIsAnswered(true);
    setShowFeedback(true);
    
    // Auto-advance after showing feedback
    setTimeout(() => {
      onAnswer(answer);
    }, 2000);
  }, [onAnswer, isAnswered]);

  useEffect(() => {
    if (timeLeft > 0 && !isAnswered) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isAnswered) {
      handleAnswer('');
    }
  }, [timeLeft, isAnswered, handleAnswer]);

  const getQuestionIcon = () => {
    switch (question.type) {
      case 'translation':
        return <RotateCw className="w-6 h-6" />;
      case 'definition':
        return <BookOpen className="w-6 h-6" />;
      case 'usage':
        return <Pencil className="w-6 h-6" />;
      default:
        return <HelpCircle className="w-6 h-6" />;
    }
  };

  const getQuestionTypeLabel = () => {
    switch (question.type) {
      case 'translation':
        return 'Translation Question';
      case 'definition':
        return 'Definition Question';
      case 'usage':
        // AI cümlelerinden oluşturulan sorular için özel etiket
        if (question.usageSource === 'ai') {
          return 'AI Usage Question';
        }
        return 'Usage Question';
      default:
        return 'Quiz Question';
    }
  };

  const isCorrect = selectedAnswer === question.correctAnswer;
  const progress = (questionNumber / totalQuestions) * 100;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="max-w-3xl mx-auto p-6"
    >
      <div className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="text-primary">{getQuestionIcon()}</div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  {getQuestionTypeLabel()}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Question {questionNumber} / {totalQuestions}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Timer */}
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className={`text-sm font-medium ${
                  timeLeft <= 10 ? 'text-red-500' : 'text-muted-foreground'
                }`}>
                  {timeLeft}s
                </span>
              </div>
              
              {/* Book info */}
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground truncate max-w-32">
                  {question.word.bookTitle}
                </span>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-muted rounded-full h-2">
            <motion.div
              className="bg-primary h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Question Content */}
        <div className="p-6">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-4 leading-relaxed">
              {question.question}
            </h2>
            
            {question.type === 'usage' && (
              <div className="bg-muted/50 rounded-lg p-4 mb-4">
                <p className="text-sm text-muted-foreground font-mono">
                  {question.question.split('\n\n')[1]}
                </p>
              </div>
            )}
          </div>

          {/* Answer Options */}
          <div className="space-y-3">
            {question.options.map((option, index) => {
              const optionLetter = String.fromCharCode(65 + index); // A, B, C, D
              const isSelected = selectedAnswer === option;
              const isCorrectOption = option === question.correctAnswer;
              
              let buttonClass = "w-full p-4 rounded-lg border-2 transition-all text-left flex items-center gap-4 ";
              
              if (showFeedback) {
                if (isCorrectOption) {
                  buttonClass += "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300";
                } else if (isSelected && !isCorrectOption) {
                  buttonClass += "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300";
                } else {
                  buttonClass += "border-muted bg-muted/30 text-muted-foreground";
                }
              } else {
                buttonClass += isSelected 
                  ? "border-primary bg-primary/10 text-primary" 
                  : "border-input hover:border-primary/50 hover:bg-muted/50 text-foreground";
              }

              return (
                <motion.button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  disabled={isAnswered}
                  className={buttonClass}
                  whileHover={!isAnswered ? { scale: 1.02 } : {}}
                  whileTap={!isAnswered ? { scale: 0.98 } : {}}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    showFeedback
                      ? isCorrectOption
                        ? "bg-green-500 text-white"
                        : isSelected
                        ? "bg-red-500 text-white"
                        : "bg-muted text-muted-foreground"
                      : isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {optionLetter}
                  </div>
                  
                  <span className="flex-1 text-sm font-medium">
                    {option}
                  </span>
                  
                  {showFeedback && isCorrectOption && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  
                  {showFeedback && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Feedback */}
        <AnimatePresence>
          {showFeedback && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`p-6 border-t ${
                isCorrect 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
              }`}
            >
              <div className="flex items-center gap-3">
                {isCorrect ? (
                  <CheckCircle className="w-6 h-6 text-green-500" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-500" />
                )}
                <div>
                  <p className={`font-semibold ${
                    isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
                  }`}>
                    {isCorrect ? 'Correct!' : 'Wrong!'}
                  </p>
                  {!isCorrect && (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                      Correct answer: <strong>{question.correctAnswer}</strong>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
