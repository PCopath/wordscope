'use client';

import { ArrowRight, Upload, BookOpen, Save, Target } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SwissCard, SwissSectionNumber, SwissButton } from '@/components/swiss';
import { scrollFadeInUp, scrollStaggerContainer, scrollStaggerItem, smoothTransition } from '@/lib/animations';

const steps = [
  {
    number: '01',
    title: 'Upload Your Book',
    description: 'Import PDF or text files to start reading.',
    icon: Upload,
  },
  {
    number: '02',
    title: 'Read & Search Words',
    description: 'Click any word while reading for instant lookup.',
    icon: BookOpen,
  },
  {
    number: '03',
    title: 'Save to Notebook',
    description: 'Build your personal vocabulary collection.',
    icon: Save,
  },
  {
    number: '04',
    title: 'Practice with Quizzes',
    description: 'Master words through AI-powered exercises.',
    icon: Target,
  },
];

export default function HowItWorksPreview() {
  return (
    <section className="relative bg-muted border-b-4 border-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-grid-pattern" />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32">
        {/* Section Header */}
        <motion.div 
          className="mb-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollFadeInUp}
          transition={smoothTransition}
        >
          <SwissSectionNumber number="02" label="PROCESS" className="mb-8" />
          <h2 className="swiss-heading-lg max-w-4xl mb-6">
            HOW WORDSCOPEAI WORKS
          </h2>
          <p className="swiss-body text-lg max-w-2xl">
            Transform your reading into a learning journey in four simple steps.
          </p>
        </motion.div>

        {/* Steps Grid - 4 columns on desktop, 2 on tablet, 1 on mobile */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1 mb-12 items-stretch"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollStaggerContainer}
        >
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div 
                key={index} 
                className="relative flex flex-col"
                variants={scrollStaggerItem}
              >
                <SwissCard
                  pattern={index % 2 === 0 ? 'dots' : 'none'}
                  border={true}
                  borderWidth={4}
                  padding="lg"
                  hover="accent"
                  className="group h-full flex flex-col"
                >
                  {/* Number Prefix - Red Accent */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="text-accent group-hover:text-white transition-colors duration-150 text-4xl font-black">
                      {step.number}
                    </div>
                    <div className="w-12 h-12 border-4 border-black flex items-center justify-center group-hover:border-white group-hover:bg-white transition-all duration-150">
                      <Icon className="w-6 h-6 group-hover:text-black transition-colors duration-150" />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="swiss-heading-sm mb-4">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="swiss-body text-sm flex-1">
                    {step.description}
                  </p>
                </SwissCard>

                {/* Arrow Connector - Desktop Only */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 left-full items-center justify-center -translate-y-1/2 -translate-x-1/2 z-10">
                    <div className="w-16 h-1 bg-black"></div>
                    <ArrowRight className="w-6 h-6 text-black -ml-1" />
                  </div>
                )}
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
            href="/how-it-works"
            variant="secondary"
            icon={ArrowRight}
            iconPosition="right"
          >
            Learn More About the Process
          </SwissButton>
        </motion.div>
      </div>
    </section>
  );
}
