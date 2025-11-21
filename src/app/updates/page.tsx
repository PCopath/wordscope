'use client';

import { motion } from 'framer-motion';
import { Sparkles, Bug, Zap, Star, ArrowRight } from 'lucide-react';
import { Header, Footer } from '../components';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

interface UpdateItem {
  date: string;
  version: string;
  type: 'feature' | 'improvement' | 'fix' | 'announcement';
  title: string;
  description: string;
  items: string[];
}

export default function UpdatesPage() {
  const updates: UpdateItem[] = [
    {
      date: '2024-01-15',
      version: '2.1.0',
      type: 'feature',
      title: 'Enhanced Quiz System',
      description: 'We\'ve completely revamped the quiz experience with new question types and improved AI-generated content.',
      items: [
        'Added multiple-choice questions with context',
        'Implemented adaptive difficulty based on performance',
        'New flashcard mode for quick review',
        'Progress tracking and statistics dashboard',
        'Export quiz results to PDF'
      ]
    },
    {
      date: '2024-01-08',
      version: '2.0.5',
      type: 'improvement',
      title: 'Performance Optimizations',
      description: 'Significant improvements to loading times and overall application performance.',
      items: [
        'Reduced initial page load time by 40%',
        'Optimized PDF rendering for large files',
        'Improved word lookup response time',
        'Enhanced caching mechanisms',
        'Better mobile performance on low-end devices'
      ]
    },
    {
      date: '2024-01-02',
      version: '2.0.4',
      type: 'fix',
      title: 'Bug Fixes and Stability',
      description: 'Fixed several critical bugs and improved overall stability of the application.',
      items: [
        'Fixed PDF viewer crash on certain file types',
        'Resolved word search timeout issues',
        'Fixed notebook synchronization problems',
        'Corrected translation accuracy for rare words',
        'Resolved mobile menu display issues'
      ]
    },
    {
      date: '2023-12-20',
      version: '2.0.3',
      type: 'feature',
      title: 'Multi-Language Support Expansion',
      description: 'Added support for 10 new language pairs, bringing the total to over 50 language combinations.',
      items: [
        'Added Japanese, Korean, and Chinese support',
        'Improved translation accuracy for European languages',
        'New language-specific definition sources',
        'Enhanced context-aware translations',
        'Better handling of idiomatic expressions'
      ]
    },
    {
      date: '2023-12-10',
      version: '2.0.2',
      type: 'improvement',
      title: 'Notebook Enhancements',
      description: 'Major improvements to the notebook feature with better organization and study tools.',
      items: [
        'Added book-based word filtering',
        'New export formats (CSV, TXT, JSON)',
        'Improved word card design',
        'Enhanced search functionality within notebook',
        'Added word frequency statistics'
      ]
    },
    {
      date: '2023-12-01',
      version: '2.0.1',
      type: 'feature',
      title: 'Dark Mode and Theme Customization',
      description: 'Introduced dark mode and theme customization options for a personalized reading experience.',
      items: [
        'System-wide dark mode support',
        'Automatic theme switching based on system preferences',
        'Customizable accent colors',
        'Improved contrast and readability',
        'Theme persistence across sessions'
      ]
    },
    {
      date: '2023-11-20',
      version: '2.0.0',
      type: 'announcement',
      title: 'Major Platform Update',
      description: 'Welcome to WordScopeAI 2.0! A complete redesign with new features and improved user experience.',
      items: [
        'Complete UI/UX redesign',
        'New responsive mobile interface',
        'Enhanced PDF viewer with better rendering',
        'Improved word definition accuracy',
        'New user onboarding flow',
        'Performance improvements across the board'
      ]
    },
    {
      date: '2023-11-10',
      version: '1.9.5',
      type: 'improvement',
      title: 'Accessibility Improvements',
      description: 'Enhanced accessibility features to make WordScopeAI usable for everyone.',
      items: [
        'Improved keyboard navigation',
        'Enhanced screen reader support',
        'Better color contrast ratios',
        'Added ARIA labels throughout',
        'Improved focus indicators'
      ]
    },
    {
      date: '2023-11-01',
      version: '1.9.4',
      type: 'feature',
      title: 'Advanced Search Capabilities',
      description: 'New search features to help you find words and content more efficiently.',
      items: [
        'Full-text search within books',
        'Advanced filtering options',
        'Search history and suggestions',
        'Regex pattern support',
        'Search result highlighting'
      ]
    }
  ];

  const getTypeIcon = (type: UpdateItem['type']) => {
    switch (type) {
      case 'feature':
        return Sparkles;
      case 'improvement':
        return Zap;
      case 'fix':
        return Bug;
      case 'announcement':
        return Star;
      default:
        return Sparkles;
    }
  };

  const getTypeColor = (type: UpdateItem['type']) => {
    switch (type) {
      case 'feature':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400';
      case 'improvement':
        return 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400';
      case 'fix':
        return 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400';
      case 'announcement':
        return 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeLabel = (type: UpdateItem['type']) => {
    switch (type) {
      case 'feature':
        return 'New Feature';
      case 'improvement':
        return 'Improvement';
      case 'fix':
        return 'Bug Fix';
      case 'announcement':
        return 'Announcement';
      default:
        return 'Update';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center mb-12 md:mb-16"
        >
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Updates & Changelog
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Stay up to date with the latest features, improvements, and fixes. 
            We&apos;re constantly working to make WordScopeAI better.
          </p>
        </motion.div>

        {/* Updates List */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-8"
        >
          {updates.map((update, index) => {
            const Icon = getTypeIcon(update.type);
            return (
              <motion.article
                key={index}
                variants={staggerItem}
                className="bg-card rounded-2xl p-6 md:p-8 border border-border"
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getTypeColor(update.type)}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold px-2 py-1 rounded ${getTypeColor(update.type)}`}>
                          {getTypeLabel(update.type)}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono">
                          v{update.version}
                        </span>
                      </div>
                      <h2 className="text-xl md:text-2xl font-bold text-foreground">
                        {update.title}
                      </h2>
                    </div>
                  </div>
                  <time className="text-sm text-muted-foreground font-medium">
                    {formatDate(update.date)}
                  </time>
                </div>

                {/* Description */}
                <p className="text-muted-foreground mb-6 text-base md:text-lg leading-relaxed">
                  {update.description}
                </p>

                {/* Items List */}
                <ul className="space-y-2">
                  {update.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start gap-3 text-sm md:text-base text-muted-foreground">
                      <ArrowRight className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </motion.div>

        {/* Subscribe Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.3 }}
          className="mt-16 bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-2xl p-8 md:p-12 border border-primary/20 text-center"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Stay Updated
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Get notified about new features, updates, and improvements. 
            We&apos;ll send you updates directly to your inbox.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-background text-foreground"
            />
            <motion.button
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold whitespace-nowrap"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Subscribe
            </motion.button>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            We respect your privacy. Unsubscribe at any time.
          </p>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

