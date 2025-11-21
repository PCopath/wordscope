'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, BookOpen, User, Settings, CreditCard, Shield } from 'lucide-react';
import { Header, Footer } from '../components';
import { fadeInUp, smoothTransition } from '@/lib/animations';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  id: string;
  title: string;
  icon: typeof HelpCircle;
  items: FAQItem[];
}

export default function FAQPage() {
  const [openCategory, setOpenCategory] = useState<string | null>('account');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggleCategory = (categoryId: string) => {
    setOpenCategory(openCategory === categoryId ? null : categoryId);
  };

  const toggleItem = (itemId: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(itemId)) {
      newOpenItems.delete(itemId);
    } else {
      newOpenItems.add(itemId);
    }
    setOpenItems(newOpenItems);
  };

  const categories: FAQCategory[] = [
    {
      id: 'account',
      title: 'Account & Registration',
      icon: User,
      items: [
        {
          question: 'Do I need to create an account to use WordScopeAI?',
          answer: 'No, you can start using WordScopeAI without creating an account. However, creating a free account allows you to save your words to the notebook, sync your data across devices, and access additional features. Your reading progress and saved words will be stored securely in the cloud.'
        },
        {
          question: 'How do I create an account?',
          answer: 'Click on the "Sign In" button in the header, then select your preferred authentication method. You can sign up using email, Google, or other supported providers. The registration process is quick and free.'
        },
        {
          question: 'Is my data secure?',
          answer: 'Yes, we take data security seriously. All your uploaded books and saved words are encrypted and stored securely. We use industry-standard security practices and comply with GDPR regulations. You can read more about our security measures in our Privacy Policy.'
        },
        {
          question: 'Can I delete my account?',
          answer: 'Yes, you can delete your account at any time from your account settings. When you delete your account, all your personal data, saved words, and uploaded books will be permanently removed from our servers. This action cannot be undone.'
        }
      ]
    },
    {
      id: 'features',
      title: 'Features & Usage',
      icon: BookOpen,
      items: [
        {
          question: 'What file formats does WordScopeAI support?',
          answer: 'WordScopeAI currently supports PDF files and plain text files (.txt). We are working on adding support for more formats like EPUB and DOCX in the future. PDF files are processed to extract text while maintaining the original layout when possible.'
        },
        {
          question: 'How does word lookup work?',
          answer: 'When you click on a word in your book or use the search function, WordScopeAI instantly provides definitions, translations, and example sentences. The system uses advanced AI to find the most relevant definitions based on context and shows you how the word appears in your book.'
        },
        {
          question: 'Can I save words from multiple books?',
          answer: 'Yes! You can save words from any number of books. Your notebook automatically organizes words by book title, making it easy to review vocabulary from specific reading materials. You can filter and search your saved words by book.'
        },
        {
          question: 'How do quizzes work?',
          answer: 'Quizzes are automatically generated from your saved words. The system creates questions about definitions, translations, and usage. You need at least 4 saved words to start a quiz. Quizzes adapt to your learning progress and help reinforce your vocabulary.'
        },
        {
          question: 'What languages are supported?',
          answer: 'WordScopeAI supports multiple language pairs for translation and learning. You can select your source language (the language you\'re reading) and target language (the language you want to learn) from the settings. Popular language pairs include English, Spanish, French, German, Portuguese, and many more.'
        }
      ]
    },
    {
      id: 'technical',
      title: 'Technical Support',
      icon: Settings,
      items: [
        {
          question: 'Why is my PDF not loading?',
          answer: 'PDF loading issues can occur due to several reasons: the file might be corrupted, too large (we recommend files under 50MB), or password-protected. Try converting the PDF to a text file or contact support if the problem persists. Ensure your internet connection is stable.'
        },
        {
          question: 'Are there any file size limits?',
          answer: 'Yes, there are file size limits to ensure optimal performance. PDF files should be under 50MB, and text files should be under 10MB. For larger files, we recommend splitting them into smaller sections or using text extraction tools before uploading.'
        },
        {
          question: 'Does WordScopeAI work offline?',
          answer: 'WordScopeAI requires an internet connection to fetch word definitions, translations, and generate quizzes. However, once loaded, you can read your books and view cached word information offline for a limited time. Full functionality requires an active internet connection.'
        },
        {
          question: 'Which browsers are supported?',
          answer: 'WordScopeAI works best on modern browsers including Chrome, Firefox, Safari, and Edge. We recommend using the latest version of your browser for the best experience. Mobile browsers are also supported for reading on the go.'
        },
        {
          question: 'How accurate are the translations?',
          answer: 'WordScopeAI uses advanced AI translation models to provide accurate translations. However, translations are context-dependent and may vary. For critical translations, we recommend consulting professional translation services or native speakers. The system continuously improves its accuracy through updates.'
        }
      ]
    },
    {
      id: 'pricing',
      title: 'Pricing & Plans',
      icon: CreditCard,
      items: [
        {
          question: 'Is WordScopeAI free?',
          answer: 'WordScopeAI offers a free tier with essential features including word lookup, basic definitions, and limited notebook storage. Premium plans are available for advanced features, unlimited storage, priority support, and enhanced AI capabilities.'
        },
        {
          question: 'What are the differences between free and premium?',
          answer: 'The free plan includes basic word lookup, limited saved words, and standard support. Premium plans offer unlimited saved words, advanced AI features, priority processing, export capabilities, and dedicated support. Check our pricing page for detailed feature comparisons.'
        },
        {
          question: 'Can I cancel my subscription anytime?',
          answer: 'Yes, you can cancel your subscription at any time from your account settings. Your premium features will remain active until the end of your current billing period. After cancellation, your account will revert to the free plan, and you\'ll retain access to your saved words.'
        },
        {
          question: 'Do you offer student discounts?',
          answer: 'We offer special pricing for students and educators. Please contact our support team with your educational institution email address to verify eligibility and receive discount information.'
        }
      ]
    },
    {
      id: 'privacy',
      title: 'Privacy & Data',
      icon: Shield,
      items: [
        {
          question: 'What data does WordScopeAI collect?',
          answer: 'We collect data necessary to provide our services, including account information, uploaded books, saved words, and usage statistics. We do not sell your personal data to third parties. For detailed information, please review our Privacy Policy.'
        },
        {
          question: 'Where is my data stored?',
          answer: 'Your data is stored on secure cloud servers with industry-standard encryption. Data centers are located in regions that comply with GDPR and other privacy regulations. You can request information about specific data storage locations by contacting support.'
        },
        {
          question: 'Can I export my saved words?',
          answer: 'Yes, premium users can export their saved words in various formats including CSV, TXT, and JSON. This allows you to backup your vocabulary or use it with other learning tools. Export functionality is available from your notebook page.'
        },
        {
          question: 'How long is my data retained?',
          answer: 'Your data is retained as long as your account is active. If you delete your account, all personal data is permanently removed within 30 days. We may retain anonymized usage statistics for service improvement purposes, but this data cannot be linked to your identity.'
        }
      ]
    }
  ];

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
            <HelpCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions about WordScopeAI. 
            Can&apos;t find what you&apos;re looking for? Contact our support team.
          </p>
        </motion.div>

        {/* FAQ Categories */}
        <div className="space-y-4">
          {categories.map((category, categoryIndex) => (
            <motion.div
              key={category.id}
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ ...smoothTransition, delay: categoryIndex * 0.1 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full flex items-center justify-between p-4 md:p-6 hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <category.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-foreground">
                    {category.title}
                  </h2>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-muted-foreground transition-transform flex-shrink-0 ${
                    openCategory === category.id ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Category Items */}
              <AnimatePresence>
                {openCategory === category.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={smoothTransition}
                    className="overflow-hidden"
                  >
                    <div className="px-4 md:px-6 pb-4 md:pb-6 space-y-2">
                      {category.items.map((item, itemIndex) => {
                        const itemId = `${category.id}-${itemIndex}`;
                        const isOpen = openItems.has(itemId);
                        return (
                          <div
                            key={itemIndex}
                            className="border border-border rounded-lg overflow-hidden"
                          >
                            <button
                              onClick={() => toggleItem(itemId)}
                              className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors text-left"
                            >
                              <span className="text-sm md:text-base font-semibold text-foreground pr-4">
                                {item.question}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 text-muted-foreground transition-transform flex-shrink-0 ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            <AnimatePresence>
                              {isOpen && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={smoothTransition}
                                  className="overflow-hidden"
                                >
                                  <div className="px-4 pb-4 text-sm md:text-base text-muted-foreground leading-relaxed">
                                    {item.answer}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Contact Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.6 }}
          className="mt-12 bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-2xl p-8 md:p-12 border border-primary/20 text-center"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Still have questions?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Our support team is here to help. Reach out to us and we&apos;ll get back to you as soon as possible.
          </p>
          <a
            href="mailto:hello@wordscope.ai"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold"
          >
            Contact Support
          </a>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

