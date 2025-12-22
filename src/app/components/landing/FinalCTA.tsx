'use client';

import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { SwissButton } from '@/components/swiss';
import { scrollFadeInUp, scrollStaggerContainer, scrollStaggerItem, scrollScaleIn, smoothTransition } from '@/lib/animations';

export default function FinalCTA() {
  const { user } = useAuth();

  return (
    <section className="relative bg-black text-white border-t-4 border-accent">
      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 swiss-grid-pattern opacity-10" />

      <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6 md:px-12 py-16 sm:py-24 md:py-32 lg:py-48">

        {/* Maximalist Typography - Centered */}
        <motion.div 
          className="text-center space-y-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={scrollFadeInUp}
          transition={smoothTransition}
        >

          {/* Headline - Absolutely Massive */}
          <h2 className="swiss-display text-white leading-[0.85]">
            START
            <br />
            LEARNING
            <br />
            <span className="text-accent">TODAY</span>
          </h2>

          {/* Subheadline - Large but secondary */}
          <p className="swiss-heading-md text-white/80 max-w-3xl mx-auto leading-tight">
            Join learners improving vocabulary through reading.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            {user ? (
              <SwissButton
                href="/app"
                variant="accent"
                icon={ArrowRight}
                iconPosition="right"
                className="text-base"
              >
                Get Started Free
              </SwissButton>
            ) : (
              <>
                <SwissButton
                  href="/login"
                  variant="accent"
                  icon={ArrowRight}
                  iconPosition="right"
                  className="text-base"
                >
                  Get Started Free
                </SwissButton>
                <button
                  onClick={() => window.location.href = '/login'}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 font-bold text-sm uppercase tracking-widest border-4 border-white bg-transparent text-white hover:bg-white hover:text-black transition-all duration-150 min-h-[44px]"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {/* Features List - Horizontal */}
          <motion.div 
            className="pt-16 mt-16 border-t-4 border-white/20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={scrollStaggerContainer}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {[
                { label: 'No Credit Card' },
                { label: 'Free Forever' },
                { label: 'Start Immediately' },
              ].map((item, index) => (
                <motion.div 
                  key={index}
                  variants={scrollStaggerItem}
                  className="relative flex flex-col items-center text-center"
                >
                  <div className="mb-3 text-accent relative inline-block overflow-visible">
                    {/* Arrow Icon */}
                    <ArrowRight className="w-12 h-12 md:w-16 md:h-16" strokeWidth={3} />
                    
                    {/* Rolling Ball Animation */}
                    <motion.div
                      className="absolute top-1/2 -translate-y-1/2"
                      initial={{ x: -12, opacity: 0 }}
                      whileInView={{ 
                        x: ['-12px', '48px', '64px'],
                        opacity: [0, 1, 1, 0]
                      }}
                      viewport={{ once: false, margin: '-100px' }}
                      transition={{
                        duration: 2,
                        times: [0, 0.3, 0.7, 1],
                        ease: [0.4, 0, 0.2, 1],
                        repeat: Infinity,
                        repeatDelay: 1.5
                      }}
                    >
                      <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-accent shadow-lg shadow-accent/50" />
                    </motion.div>
                  </div>
                  <div className="swiss-label text-white/60">
                    {item.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Large Number Stat */}
          <motion.div 
            className="pt-24"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={scrollScaleIn}
            transition={{ ...smoothTransition, delay: 0.2 }}
          >
            <div className="inline-block border-4 border-accent px-12 py-8">
              <div className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black text-accent leading-none">
                100%
              </div>
              <div className="swiss-label text-white mt-4">
                Satisfaction Guaranteed
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
