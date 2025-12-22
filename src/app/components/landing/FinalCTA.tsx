'use client';

import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SwissButton } from '@/components/swiss';

export default function FinalCTA() {
  const { user } = useAuth();

  return (
    <section className="relative bg-black text-white border-t-4 border-accent">
      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 swiss-grid-pattern opacity-10" />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 py-32 md:py-48">

        {/* Maximalist Typography - Centered */}
        <div className="text-center space-y-12">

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
          <div className="pt-16 mt-16 border-t-4 border-white/20">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto text-left">
              <div>
                <div className="text-6xl font-black mb-3 text-accent">
                  →
                </div>
                <div className="swiss-label text-white/60">
                  No Credit Card
                </div>
              </div>
              <div>
                <div className="text-6xl font-black mb-3 text-accent">
                  →
                </div>
                <div className="swiss-label text-white/60">
                  Free Forever
                </div>
              </div>
              <div>
                <div className="text-6xl font-black mb-3 text-accent">
                  →
                </div>
                <div className="swiss-label text-white/60">
                  Start Immediately
                </div>
              </div>
            </div>
          </div>

          {/* Large Number Stat */}
          <div className="pt-24">
            <div className="inline-block border-4 border-accent px-12 py-8">
              <div className="text-8xl md:text-9xl font-black text-accent leading-none">
                100%
              </div>
              <div className="swiss-label text-white mt-4">
                Satisfaction Guaranteed
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
