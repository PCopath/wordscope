'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, HelpCircle, ChevronDown } from 'lucide-react';
import { fadeInUp, smoothTransition } from '@/lib/animations';
import Link from 'next/link';

const faqs = [
  {
    question: 'Do I need an account?',
    answer: 'No, you can start using WordScopeAI without creating an account. However, creating a free account allows you to save your words to the notebook, sync your data across devices, and access additional features.',
  },
  {
    question: 'What file formats are supported?',
    answer: 'WordScopeAI currently supports PDF files and plain text files (.txt). We are working on adding support for more formats like EPUB and DOCX in the future.',
  },
  {
    question: 'Is it free?',
    answer: 'WordScopeAI offers a free tier with essential features including word lookup, basic definitions, and limited notebook storage. Premium plans are available for advanced features.',
  },
  {
    question: 'How accurate are translations?',
    answer: 'WordScopeAI uses advanced AI translation models to provide accurate translations. However, translations are context-dependent and may vary. For critical translations, we recommend consulting professional translation services.',
  },
];

export default function FAQPreview() {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const toggleItem = (index: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <section className="py-12 md:py-16 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center mb-8 md:mb-12"
        >
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <HelpCircle className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Quick answers to common questions about WordScopeAI.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.1 }}
          className="space-y-4 mb-8"
        >
          {faqs.map((faq, index) => {
            const isOpen = openItems.has(index);
            return (
              <motion.div
                key={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ ...smoothTransition, delay: 0.1 * index }}
                className="bg-card rounded-xl border border-border overflow-hidden hover:border-primary/20 transition-all"
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full flex items-center justify-between p-4 md:p-6 text-left hover:bg-muted/30 transition-colors"
                >
                  <span className="text-base md:text-lg font-semibold text-foreground pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-muted-foreground transition-transform flex-shrink-0 ${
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
                      <div className="px-4 md:px-6 pb-4 md:pb-6 text-sm md:text-base text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.4 }}
          className="text-center"
        >
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold min-h-[44px]"
          >
            View All FAQs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
