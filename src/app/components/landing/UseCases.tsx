'use client';

import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Briefcase } from 'lucide-react';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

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
  { value: '50K+', label: 'Active Users' },
  { value: '1M+', label: 'Words Saved' },
  { value: '25+', label: 'Languages' },
  { value: '98%', label: 'Satisfaction' },
];

export default function UseCases() {
  return (
    <section className="py-12 md:py-16 lg:py-20 bg-background">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center mb-8 md:mb-12"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Perfect For
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Whether you&apos;re learning a new language, studying for exams, or advancing your career, WordScopeAI adapts to your needs.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12"
        >
          {useCases.map((useCase, index) => (
            <motion.div
              key={index}
              variants={staggerItem}
              className="bg-card rounded-xl p-6 md:p-8 border border-border text-center hover:border-primary/20 transition-all hover:shadow-lg"
            >
              <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                index === 0 ? 'bg-blue-500/10' : index === 1 ? 'bg-purple-500/10' : 'bg-green-500/10'
              }`}>
                <useCase.icon className={`w-8 h-8 md:w-10 md:h-10 ${
                  index === 0 ? 'text-blue-500' : index === 1 ? 'text-purple-500' : 'text-green-500'
                }`} />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">
                {useCase.title}
              </h3>
              <p className="text-sm md:text-base text-muted-foreground">
                {useCase.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Statistics */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={staggerItem}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                {stat.value}
              </div>
              <div className="text-sm md:text-base text-muted-foreground">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
