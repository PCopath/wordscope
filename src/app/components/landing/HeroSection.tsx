'use client';

import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { SwissButton } from '@/components/swiss';
import ReaderPreview from './ReaderPreview';
import { scrollFadeInUp, scrollFadeIn, smoothTransition } from '@/lib/animations';

export default function HeroSection() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden bg-white border-b-4 border-black">
      {/* Asymmetric Grid Layout - 7:5 ratio */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* Left Side - Massive Typography (7 columns) */}
          <motion.div 
            className="lg:col-span-7 space-y-6 md:space-y-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={scrollFadeInUp}
            transition={smoothTransition}
          >
            {/* Section Number */}
            <div className="swiss-section-number">
              01. SYSTEM
            </div>

            {/* Headline with Image - Side by Side */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-[0.9] tracking-tight uppercase flex-shrink-0">
                MASTER
                <br />
                NEW
                <br />
                <span className="text-accent">LANGUAGES</span>
              </h1>
              
              {/* Image - Responsive sizing */}
              <div className="relative w-32 h-24 sm:w-40 sm:h-28 md:w-56 md:h-40 lg:w-72 lg:h-48 flex-shrink-0">
                <Image
                  src="/Konu.png"
                  alt="WordScopeAI"
                  fill
                  sizes="(max-width: 640px) 128px, (max-width: 768px) 160px, (max-width: 1024px) 224px, 288px"
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Body Copy - Flush Left */}
            <div className="max-w-xl space-y-3 md:space-y-4">
              <p className="swiss-body text-base md:text-lg">
                Upload your books. Click on words. Get instant definitions and translations.
                Build your vocabulary naturally while reading what you love.
              </p>

              <p className="swiss-body text-sm md:text-base">
                No flashcards. No tedious memorization. Just pure, contextual learning through literature.
              </p>
            </div>

            {/* CTA Buttons - Stacked on Mobile, Inline on Desktop */}
            <div className="flex flex-col sm:flex-row items-start gap-3">
              {user ? (
                <SwissButton
                  href="/app"
                  variant="primary"
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  Start Reading
                </SwissButton>
              ) : (
                <>
                  <SwissButton
                    href="/login"
                    variant="accent"
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Get Started Free
                  </SwissButton>
                  <SwissButton
                    href="/login"
                    variant="secondary"
                  >
                    Sign In
                  </SwissButton>
                </>
              )}
            </div>

            {/* Feature Stats - Grid of 3 */}
            <div className="pt-6 md:pt-8 border-t-4 border-black">
              <div className="grid grid-cols-3 gap-4 md:gap-6">
                <div>
                  <div className="text-3xl md:text-4xl lg:text-5xl font-black">
                    PDF
                  </div>
                  <div className="swiss-label mt-1 text-xs md:text-sm">
                    Support
                  </div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl lg:text-5xl font-black">
                    20+
                  </div>
                  <div className="swiss-label mt-1 text-xs md:text-sm">
                    Languages
                  </div>
                </div>
                <div>
                  <div className="text-3xl md:text-4xl lg:text-5xl font-black">
                    INSTANT
                  </div>
                  <div className="swiss-label mt-1 text-xs md:text-sm">
                    Lookups
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Reader Preview (5 columns) */}
          <motion.div 
            className="lg:col-span-5 relative hidden lg:block"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={scrollFadeIn}
            transition={{ ...smoothTransition, delay: 0.2 }}
          >
            <div className="sticky top-24">
              <ReaderPreview />
            </div>
          </motion.div>

        </div>
      </div>

      {/* Mobile Reader Preview */}
      <motion.div 
        className="lg:hidden px-6 pb-12"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-50px' }}
        variants={scrollFadeInUp}
        transition={smoothTransition}
      >
        <ReaderPreview />
      </motion.div>
    </section>
  );
}
