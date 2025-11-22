'use client';

import { motion } from 'framer-motion';
import { FileText, Search, BookMarked, Target } from 'lucide-react';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

const valueProps = [
  {
    icon: FileText,
    title: 'Upload & Read',
    description: 'Upload PDF or text files and read in our intuitive interface.',
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
  },
  {
    icon: Search,
    title: 'Instant Lookup',
    description: 'Click any word for instant definitions and translations with context.',
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-500/10',
  },
  {
    icon: BookMarked,
    title: 'Save & Learn',
    description: 'Build your personal vocabulary notebook organized by book.',
    iconColor: 'text-green-500',
    iconBg: 'bg-green-500/10',
  },
  {
    icon: Target,
    title: 'Practice with Quizzes',
    description: 'Master your vocabulary with AI-generated quizzes from saved words.',
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-500/10',
  },
];

export default function ValueProposition() {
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
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Everything You Need to Learn
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            A complete learning ecosystem that transforms your reading into an immersive language learning experience
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
        >
          {valueProps.map((prop, index) => (
            <motion.div
              key={index}
              variants={staggerItem}
              className="bg-card rounded-xl p-6 border border-border hover:border-primary/20 transition-all hover:shadow-lg"
            >
              <div className={`w-12 h-12 ${prop.iconBg} rounded-xl flex items-center justify-center mb-4`}>
                <prop.icon className={`w-6 h-6 ${prop.iconColor}`} />
              </div>
              <h3 className="text-lg md:text-xl font-semibold text-foreground mb-2">
                {prop.title}
              </h3>
              <p className="text-sm md:text-base text-muted-foreground">
                {prop.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
