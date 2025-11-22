'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Upload, BookOpen, Save, Target } from 'lucide-react';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';
import Link from 'next/link';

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
    <section className="py-12 md:py-16 lg:py-20">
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
            How WordScopeAI Works
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform your reading into a learning journey in four simple steps.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-8"
        >
          {steps.map((step, index) => (
            <motion.div
              key={index}
              variants={staggerItem}
              className="relative"
            >
              <div className="bg-card rounded-xl p-6 border border-border hover:border-primary/20 transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-2xl font-bold text-primary">{step.number}</span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-1/2 left-full items-center justify-center -translate-y-1/2 -translate-x-1/2 z-10">
                  <ArrowRight className="w-5 h-5 text-muted-foreground/40" />
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center"
        >
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 px-6 py-3 text-primary hover:text-primary/80 transition-colors font-semibold min-h-[44px]"
          >
            Learn More About the Process
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
