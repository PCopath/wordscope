'use client';

import { FileText, Search, BookMarked, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { SwissCard, SwissSectionNumber } from '@/components/swiss';
import { scrollFadeInUp, scrollStaggerContainer, scrollStaggerItem, smoothTransition } from '@/lib/animations';

const valueProps = [
  {
    icon: FileText,
    number: '01',
    title: 'Upload & Read',
    description: 'Upload PDF or text files. Read in our reader interface with instant word lookup capability.',
  },
  {
    icon: Search,
    number: '02',
    title: 'Instant Lookup',
    description: 'Click any word for definitions and translations. Context-aware results from your book.',
  },
  {
    icon: BookMarked,
    number: '03',
    title: 'Save & Learn',
    description: 'Build your personal vocabulary notebook. Organized by book for contextual review.',
  },
  {
    icon: Target,
    number: '04',
    title: 'Practice Quizzes',
    description: 'Master vocabulary with AI-generated quizzes. Practice makes permanent.',
  },
];

export default function ValueProposition() {
  return (
    <section className="relative bg-white border-b-4 border-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-diagonal opacity-50" />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32">

        {/* Section Header */}
        <motion.div 
          className="mb-24"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollFadeInUp}
          transition={smoothTransition}
        >
          <SwissSectionNumber number="03" label="METHOD" className="mb-8" />
          <h2 className="swiss-heading-lg max-w-4xl">
            EVERYTHING YOU NEED TO LEARN
          </h2>
        </motion.div>

        {/* Grid of Features - 4 columns on desktop, 2 on tablet, 1 on mobile */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-1"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollStaggerContainer}
        >
          {valueProps.map((prop, index) => {
            const Icon = prop.icon;
            return (
              <motion.div
                key={index}
                variants={scrollStaggerItem}
              >
                <SwissCard
                  border={true}
                  borderWidth={4}
                  padding="lg"
                  hover="lift"
                  className="group"
                >
                {/* Number Prefix */}
                <div className="text-accent text-sm font-bold tracking-widest mb-6">
                  {prop.number}
                </div>

                {/* Icon - Large, Geometric */}
                <div className="mb-8">
                  <div className="w-20 h-20 border-4 border-black flex items-center justify-center group-hover:border-accent group-hover:bg-accent transition-all duration-150">
                    <Icon className="w-10 h-10 group-hover:text-white transition-colors duration-150" />
                  </div>
                </div>

                {/* Title - Swiss Heading */}
                <h3 className="swiss-heading-sm mb-4">
                  {prop.title}
                </h3>

                {/* Description - Body Copy */}
                <p className="swiss-body text-sm">
                  {prop.description}
                </p>
              </SwissCard>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom Stats Bar - Full Width */}
        <motion.div 
          className="mt-24 pt-12 border-t-4 border-black"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollStaggerContainer}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {[
              { value: 'PDF', label: 'Reading Support' },
              { value: '20+', label: 'Languages' },
              { value: 'Private', label: 'User Files' },
              { value: 'Quizzes', label: 'Active Recall' },
            ].map((stat, index) => (
              <motion.div 
                key={index}
                className="text-center"
                variants={scrollStaggerItem}
              >
                <div className="text-5xl font-black mb-2">{stat.value}</div>
                <div className="swiss-label">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
