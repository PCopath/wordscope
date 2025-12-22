'use client';

import { motion } from 'framer-motion';
import { Zap, Globe } from 'lucide-react';
import Image from 'next/image';
import { SwissSectionNumber } from '@/components/swiss';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Instant word lookups powered by advanced AI technology. No waiting, no delays - just seamless learning as you read.',
    iconColor: 'text-yellow-500',
    iconBg: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
    highlightColor: 'bg-yellow-500/20',
    image: '/Gemini_Generated_Image_zb0tnbzb0tnbzb0t.png',
  },
  {
    icon: Globe,
    title: 'Multi-Language Support',
    description: 'Learn words in multiple language pairs. Whether you\'re studying English, Spanish, French, or more - we\'ve got you covered.',
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    highlightColor: 'bg-blue-500/20',
    image: '/ASA.png',
  },
];

export default function KeyFeatures() {
  return (
    <section id="features" className="py-12 md:py-16 lg:py-20 bg-gradient-to-b from-background to-primary/5">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center mb-12 md:mb-16"
        >
          <SwissSectionNumber number="04" label="FEATURES" className="mb-8" />
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Powerful Features for Effective Learning
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Cutting-edge technology meets intuitive design to give you the best language learning experience.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="space-y-16 md:space-y-20"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={staggerItem}
              className={`grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center ${
                index % 2 === 1 ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Left/Right Side - Icon and Text */}
              <div className={`flex flex-col gap-6 ${index % 2 === 1 ? 'md:order-2' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 ${feature.iconBg} rounded-xl flex items-center justify-center border ${feature.borderColor}`}>
                    <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-foreground">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Right/Left Side - Visual Mockup */}
              <div className={`${index % 2 === 1 ? 'md:order-1' : ''}`}>
                {feature.image ? (
                  <div
                    className={`relative w-full max-w-md mx-auto md:max-w-none rounded-xl overflow-hidden shadow-lg border ${feature.borderColor} bg-card`}
                    style={{
                      aspectRatio: feature.image === '/Gemini_Generated_Image_zb0tnbzb0tnbzb0t.png'
                        ? '2214/1324'
                        : feature.image === '/ASA.png'
                        ? '2048/1877'
                        : '16/9'
                    }}
                  >
                    <Image
                      src={feature.image}
                      alt={feature.title}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 768px) 80vw, (max-width: 1024px) 45vw, 40vw"
                      className="object-contain"
                      priority={index === 0}
                      loading={index === 0 ? 'eager' : 'lazy'}
                    />
                  </div>
                ) : (
                  <div className={`relative bg-card rounded-xl border ${feature.borderColor} p-6 md:p-8 shadow-lg`}>
                    {/* Mockup Document */}
                    <div className="space-y-3">
                      <div className="h-2 bg-muted rounded w-3/4"></div>
                      <div className="h-2 bg-muted rounded w-full"></div>
                      <div className="h-2 bg-muted rounded w-5/6"></div>
                      {/* Highlighted Line */}
                      <div className={`h-3 ${feature.highlightColor} rounded flex items-center justify-center gap-2 px-3`}>
                        <feature.icon className={`w-4 h-4 ${feature.iconColor}`} />
                        <div className="h-1.5 bg-foreground/20 rounded w-1/2"></div>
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
