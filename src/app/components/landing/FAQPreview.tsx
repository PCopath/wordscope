'use client';

import { useState } from 'react';
import { ArrowRight, HelpCircle, Plus } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SwissCard, SwissSectionNumber, SwissButton } from '@/components/swiss';
import { scrollFadeInUp, scrollStaggerContainer, scrollStaggerItem, smoothTransition } from '@/lib/animations';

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
    <section className="relative bg-white border-b-4 border-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-dots" />

      <div className="relative max-w-4xl mx-auto px-6 md:px-12 py-24 md:py-32">
        {/* Section Header */}
        <motion.div 
          className="mb-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollFadeInUp}
          transition={smoothTransition}
        >
          <SwissSectionNumber number="07" label="FAQ" className="mb-8" />
          <div className="w-16 h-16 border-4 border-black flex items-center justify-center mb-6">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h2 className="swiss-heading-lg max-w-3xl mb-6">
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <p className="swiss-body text-lg max-w-2xl">
            Quick answers to common questions about WordScopeAI.
          </p>
        </motion.div>

        {/* FAQ Items */}
        <motion.div 
          className="space-y-1 mb-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollStaggerContainer}
        >
          {faqs.map((faq, index) => {
            const isOpen = openItems.has(index);
            return (
              <motion.div
                key={index}
                variants={scrollStaggerItem}
              >
                <SwissCard
                pattern="none"
                border={true}
                borderWidth={4}
                padding="md"
                hover="accent"
                className="group"
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full flex items-center justify-between text-left min-h-[44px] py-2"
                >
                  <span className="swiss-heading-sm pr-4 group-hover:text-white transition-colors duration-150">
                    {faq.question}
                  </span>
                  <div className={`w-10 h-10 md:w-8 md:h-8 border-4 border-black flex items-center justify-center flex-shrink-0 swiss-plus-rotate ${
                    isOpen ? 'rotate-90' : ''
                  }`}>
                    <Plus className="w-5 h-5" />
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-6 pt-6 border-t-4 border-black">
                    <p className="swiss-body text-sm group-hover:text-white transition-colors duration-150">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </SwissCard>
              </motion.div>
            );
          })}
        </motion.div>

        {/* CTA */}
        <motion.div 
          className="text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollFadeInUp}
          transition={smoothTransition}
        >
          <SwissButton
            href="/faq"
            variant="secondary"
            icon={ArrowRight}
            iconPosition="right"
          >
            View All FAQs
          </SwissButton>
        </motion.div>
      </div>
    </section>
  );
}
