'use client';

import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SwissButton } from '@/components/swiss';

export default function HeroSection() {
  const { user } = useAuth();

  return (
    <section className="relative overflow-hidden bg-white border-b-4 border-black">
      {/* Asymmetric Grid Layout - 7:5 ratio */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32 lg:py-48">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">

          {/* Left Side - Massive Typography (7 columns) */}
          <div className="lg:col-span-7 space-y-12">
            {/* Section Number */}
            <div className="swiss-section-number">
              01. SYSTEM
            </div>

            {/* Headline - Brutally Large */}
            <h1 className="swiss-display">
              MASTER
              <br />
              NEW
              <br />
              <span className="text-accent">LANGUAGES</span>
            </h1>

            {/* Body Copy - Flush Left */}
            <div className="max-w-xl space-y-6">
              <p className="swiss-body text-lg">
                Upload your books. Click on words. Get instant definitions and translations.
                Build your vocabulary naturally while reading what you love.
              </p>

              <p className="swiss-body">
                No flashcards. No tedious memorization. Just pure, contextual learning through literature.
              </p>
            </div>

            {/* CTA Buttons - Stacked on Mobile, Inline on Desktop */}
            <div className="flex flex-col sm:flex-row items-start gap-4">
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
            <div className="pt-12 border-t-4 border-black">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-4xl md:text-6xl font-black">
                    PDF
                  </div>
                  <div className="swiss-label mt-2">
                    Support
                  </div>
                </div>
                <div>
                  <div className="text-4xl md:text-6xl font-black">
                    20+
                  </div>
                  <div className="swiss-label mt-2">
                    Languages
                  </div>
                </div>
                <div>
                  <div className="text-4xl md:text-6xl font-black">
                    ∞
                  </div>
                  <div className="swiss-label mt-2">
                    Lookups
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Bauhaus Geometric Composition (5 columns) */}
          <div className="lg:col-span-5 relative hidden lg:block">
            <div className="sticky top-24">
              {/* Background Pattern Grid */}
              <div className="absolute inset-0 swiss-grid-pattern" />

              {/* Geometric Composition - Overlapping Shapes */}
              <div className="relative h-[600px]">

                {/* Large Circle - Red Accent */}
                <div
                  className="absolute top-0 right-0 w-64 h-64 border-4 border-accent"
                  style={{ borderRadius: '50%' }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl font-black">A</span>
                  </div>
                </div>

                {/* Rectangle - Black Fill */}
                <div className="absolute top-32 left-0 w-48 h-72 bg-black flex items-end p-8">
                  <div className="swiss-label text-white">
                    READING
                  </div>
                </div>

                {/* Small Circle - White with Border */}
                <div
                  className="absolute bottom-24 right-12 w-40 h-40 bg-white border-4 border-black"
                  style={{ borderRadius: '50%' }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl font-black">→</span>
                  </div>
                </div>

                {/* Horizontal Line - Accent */}
                <div className="absolute bottom-48 left-24 w-64 h-1 bg-accent" />

                {/* Square - Muted Background with Dots */}
                <div className="absolute bottom-0 left-12 w-56 h-56 bg-muted border-4 border-black relative overflow-hidden">
                  <div className="absolute inset-0 swiss-dots" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="swiss-heading-sm text-center">
                      LEARN
                      <br />
                      BY
                      <br />
                      DOING
                    </div>
                  </div>
                </div>

                {/* Vertical Line - Black */}
                <div className="absolute top-48 right-32 w-1 h-48 bg-black" />

              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Geometric Accent - Simplified Version */}
      <div className="lg:hidden px-6 pb-24">
        <div className="relative h-64 bg-muted border-4 border-black">
          <div className="absolute inset-0 swiss-dots" />

          {/* Accent Circle */}
          <div
            className="absolute -top-8 -right-8 w-32 h-32 border-4 border-accent bg-white"
            style={{ borderRadius: '50%' }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-black">A</span>
            </div>
          </div>

          {/* Text Content */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="swiss-heading-sm text-center">
              CONTEXTUAL
              <br />
              LEARNING
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
