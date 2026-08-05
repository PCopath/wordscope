'use client';

import { BookOpen, GraduationCap, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';
import { SwissCard, SwissSectionNumber } from '@/components/swiss';
import { scrollFadeInUp, scrollStaggerContainer, scrollStaggerItem, smoothTransition } from '@/lib/animations';

const useCases = [
  {
    icon: BookOpen,
    title: 'Language Learners',
    description: 'Improve your vocabulary while reading authentic content in your target language. Make reading your superpower for language acquisition.',
  },
  {
    icon: GraduationCap,
    title: 'Students',
    description: 'Study academic texts more effectively with instant word lookups and contextual definitions. Turn complex readings into learning opportunities.',
  },
  {
    icon: Briefcase,
    title: 'Professionals',
    description: 'Read technical documents and international content with confidence. Build industry-specific vocabulary in multiple languages.',
  },
];

const stats = [
  { value: 'PDF', label: 'Upload Support' },
  { value: '20+', label: 'Languages' },
  { value: 'Instant', label: 'Word Lookups' },
  { value: 'Quizzes', label: 'Active Recall' },
];

export default function UseCases() {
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
          <SwissSectionNumber number="06" label="USE CASES" className="mb-8" />
          <h2 className="swiss-heading-lg max-w-4xl mb-6">
            PERFECT FOR
          </h2>
          <p className="swiss-body text-lg max-w-2xl">
            Whether you&apos;re learning a new language, studying for exams, or advancing your career, WordScopeAI adapts to your needs.
          </p>
        </motion.div>

        {/* Use Cases Grid - 3 columns */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-1 mb-24 items-stretch"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollStaggerContainer}
        >
          {useCases.map((useCase, index) => {
            const Icon = useCase.icon;
            return (
              <motion.div
                key={index}
                variants={scrollStaggerItem}
                className="h-full"
              >
                <SwissCard
                pattern={index === 0 ? 'dots' : index === 1 ? 'diagonal' : 'none'}
                border={true}
                borderWidth={4}
                padding="lg"
                hover="accent"
                className="text-center group flex flex-col h-full"
              >
                {/* Icon - Geometric Container */}
                <div className="w-20 h-20 border-4 border-black flex items-center justify-center mx-auto mb-6 group-hover:border-white group-hover:bg-white transition-all duration-150">
                  <Icon className="w-10 h-10 group-hover:text-black transition-colors duration-150" />
                </div>

                {/* Title */}
                <h3 className="swiss-heading-sm mb-4">
                  {useCase.title}
                </h3>

                {/* Description */}
                <p className="swiss-body text-sm">
                  {useCase.description}
                </p>
              </SwissCard>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Statistics - 4 columns */}
        <motion.div 
          className="pt-12 border-t-4 border-black"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollStaggerContainer}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {stats.map((stat, index) => (
              <motion.div 
                key={index} 
                className="text-center"
                variants={scrollStaggerItem}
              >
                <div className="text-5xl md:text-6xl font-black mb-3 text-black">
                  {stat.value}
                </div>
                <div className="swiss-label">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
