'use client';

import { motion } from 'framer-motion';
import { BookOpen, Search, BookMarked, Target, Zap, Globe, FileText, ArrowRight } from 'lucide-react';
import { Header, Footer } from '../components';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

export default function HowItWorksPage() {
  const steps = [
    {
      number: 1,
      title: 'Upload Your Book',
      description: 'Start by uploading a PDF or text file of the book you want to read. WordScopeAI supports various formats and automatically extracts the text content for analysis.',
      icon: FileText,
      features: ['PDF and text file support', 'Automatic text extraction', 'Secure cloud storage']
    },
    {
      number: 2,
      title: 'Read and Search',
      description: 'Read your book in our intuitive reader interface. When you encounter an unfamiliar word, simply click on it or use the search function to look it up instantly.',
      icon: Search,
      features: ['Interactive word selection', 'Instant word lookup', 'Context-aware search']
    },
    {
      number: 3,
      title: 'Get Comprehensive Definitions',
      description: 'WordScopeAI provides detailed definitions, translations, and example sentences for every word. See how words are used in your book and in other contexts.',
      icon: BookOpen,
      features: ['Multiple definitions', 'Translation support', 'Context examples from your book']
    },
    {
      number: 4,
      title: 'Save to Your Notebook',
      description: 'Build your personal vocabulary by saving words to your notebook. Organize words by book and review them anytime to reinforce your learning.',
      icon: BookMarked,
      features: ['Personal word collection', 'Book-based organization', 'Easy review and study']
    },
    {
      number: 5,
      title: 'Practice with Quizzes',
      description: 'Test your knowledge with AI-generated quizzes based on your saved words. Practice definitions, translations, and usage to master your vocabulary.',
      icon: Target,
      features: ['AI-generated questions', 'Multiple quiz formats', 'Progress tracking']
    }
  ];

  const features = [
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Instant word lookups and translations powered by advanced AI technology.'
    },
    {
      icon: Globe,
      title: 'Multi-Language Support',
      description: 'Learn words in multiple language pairs with accurate translations and definitions.'
    },
    {
      icon: BookOpen,
      title: 'Context-Aware Learning',
      description: 'See how words are used in your actual reading material for better understanding.'
    },
    {
      icon: Target,
      title: 'Personalized Learning',
      description: 'Build your vocabulary based on what you actually read, not generic word lists.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center mb-12 md:mb-16"
        >
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            How WordScopeAI Works
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Transform your reading experience into a powerful language learning journey. 
            Discover how WordScopeAI makes vocabulary acquisition natural and effortless.
          </p>
        </motion.div>

        {/* Steps Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-8 md:space-y-12 mb-16"
        >
          {steps.map((step) => (
            <motion.div
              key={step.number}
              variants={staggerItem}
              className="bg-card rounded-2xl p-6 md:p-8 border border-border"
            >
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-primary/10 rounded-2xl flex items-center justify-center">
                    <step.icon className="w-8 h-8 md:w-10 md:h-10 text-primary" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                      Step {step.number}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                      {step.title}
                    </h2>
                  </div>
                  <p className="text-muted-foreground mb-4 text-base md:text-lg leading-relaxed">
                    {step.description}
                  </p>
                  <ul className="space-y-2">
                    {step.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm md:text-base text-muted-foreground">
                        <ArrowRight className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.3 }}
          className="mb-16"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial="hidden"
                animate="visible"
                variants={staggerItem}
                transition={{ delay: 0.1 * index }}
                className="bg-card rounded-xl p-6 border border-border hover:border-primary/20 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-sm md:text-base">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Use Cases Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.4 }}
          className="bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-2xl p-8 md:p-12 border border-primary/20"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6 text-center">
            Perfect For
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Language Learners
              </h3>
              <p className="text-sm text-muted-foreground">
                Improve your vocabulary while reading authentic content in your target language.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Students
              </h3>
              <p className="text-sm text-muted-foreground">
                Study academic texts more effectively with instant definitions and translations.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Professionals
              </h3>
              <p className="text-sm text-muted-foreground">
                Read technical documents and literature in foreign languages with confidence.
              </p>
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.5 }}
          className="text-center mt-12"
        >
          <motion.a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </motion.a>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

