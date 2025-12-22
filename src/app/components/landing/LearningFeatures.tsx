'use client';

import { motion } from 'framer-motion';
import { BookOpen, Target } from 'lucide-react';
import Image from 'next/image';
import { SwissSectionNumber } from '@/components/swiss';
import { scrollFadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

const learningFeatures = [
  {
    icon: BookOpen,
    title: 'Context-Aware Learning',
    description: 'See exactly how words are used in your actual reading material. Learn vocabulary in context for better retention and understanding.',
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-500/10',
    borderColor: 'border-purple-500/20',
    highlightColor: 'bg-purple-500/20',
    order: 'normal',
    image: '/Gemini_Generated_Image_x2wq0hx2wq0hx2wq.png',
  },
  {
    icon: Target,
    title: 'Personalized Learning',
    description: 'Build vocabulary based on what you actually read. Your learning path is unique, adaptive, and tailored to your interests.',
    iconColor: 'text-green-500',
    iconBg: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    highlightColor: 'bg-green-500/20',
    order: 'reverse',
    image: '/Gemini_Generated_Image_rlif6krlif6krlif.png',
  },
];

export default function LearningFeatures() {
  return (
    <section className="py-12 md:py-16 lg:py-20 bg-background">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollFadeInUp}
          transition={smoothTransition}
          className="text-center mb-12 md:mb-16"
        >
          <SwissSectionNumber number="05" label="LEARNING" className="mb-8" />
        </motion.div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="space-y-16 md:space-y-20"
        >
          {learningFeatures.map((feature, index) => (
            <motion.div
              key={index}
              variants={staggerItem}
              className={`grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center ${
                feature.order === 'reverse' ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Icon and Text Side */}
              <div className={`flex flex-col gap-6 ${feature.order === 'reverse' ? 'md:order-2' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 ${feature.iconBg} rounded-2xl flex items-center justify-center border-2 ${feature.borderColor}`}>
                    <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-foreground">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Visual Mockup Side */}
              <div className={`${feature.order === 'reverse' ? 'md:order-1' : ''}`}>
                {feature.image ? (
                  <div
                    className={`relative w-full max-w-md mx-auto md:max-w-none rounded-xl overflow-hidden shadow-lg border-2 ${feature.borderColor} bg-card`}
                    style={{
                      aspectRatio: feature.image === '/Gemini_Generated_Image_x2wq0hx2wq0hx2wq.png'
                        ? '2048/1894'
                        : feature.image === '/Gemini_Generated_Image_rlif6krlif6krlif.png'
                        ? '2046/1884'
                        : '16/9'
                    }}
                  >
                    <Image
                      src={feature.image}
                      alt={feature.title}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 768px) 80vw, (max-width: 1024px) 45vw, 40vw"
                      className="object-contain"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className={`relative bg-card rounded-xl border-2 ${feature.borderColor} p-6 md:p-8 shadow-lg`}>
                    {/* Mockup Document */}
                    <div className="space-y-3">
                      <div className="h-2 bg-muted rounded w-3/4"></div>
                      <div className="h-2 bg-muted rounded w-full"></div>
                      <div className="h-2 bg-muted rounded w-5/6"></div>
                      {/* Highlighted Line */}
                      <div className={`h-3 ${feature.highlightColor} rounded flex items-center justify-center gap-2 px-3`}>
                        <feature.icon className={`w-4 h-4 ${feature.iconColor}`} />
                      </div>
                      <div className="h-2 bg-muted rounded w-4/5"></div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

