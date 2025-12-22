'use client';

import { BookOpen, Target } from 'lucide-react';
import { SwissCard, SwissSectionNumber } from '@/components/swiss';

const learningFeatures = [
  {
    icon: BookOpen,
    title: 'Context-Aware Learning',
    description: 'See exactly how words are used in your actual reading material. Learn vocabulary in context for better retention and understanding.',
    order: 'normal',
  },
  {
    icon: Target,
    title: 'Personalized Learning',
    description: 'Build vocabulary based on what you actually read. Your learning path is unique, adaptive, and tailored to your interests.',
    order: 'reverse',
  },
];

export default function LearningFeatures() {
  return (
    <section className="relative bg-white border-b-4 border-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-diagonal" />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32">
        {/* Section Header */}
        <div className="mb-24">
          <SwissSectionNumber number="05" label="LEARNING" className="mb-8" />
          <h2 className="swiss-heading-lg max-w-4xl">
            INTELLIGENT LEARNING FEATURES
          </h2>
        </div>

        {/* Asymmetric Grid - Alternating Layout */}
        <div className="space-y-24 md:space-y-32">
          {learningFeatures.map((feature, index) => {
            const Icon = feature.icon;
            const isReversed = feature.order === 'reverse';
            
            return (
              <div
                key={index}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-center ${
                  isReversed ? 'lg:flex-row-reverse' : ''
                }`}
              >
                {/* Text Side - 7 columns */}
                <div className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : ''}`}>
                  <SwissCard
                    pattern={index % 2 === 0 ? 'grid' : 'dots'}
                    border={true}
                    borderWidth={4}
                    padding="lg"
                    hover="invert"
                    className="bg-muted group"
                  >
                    <div className="flex items-center gap-6 mb-8">
                      <div className="w-20 h-20 border-4 border-black flex items-center justify-center group-hover:border-white group-hover:bg-white transition-all duration-150">
                        <Icon className="w-10 h-10 group-hover:text-black transition-colors duration-150" />
                      </div>
                      <h3 className="swiss-heading-md">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="swiss-body text-lg">
                      {feature.description}
                    </p>
                  </SwissCard>
                </div>

                {/* Visual Side - 5 columns */}
                <div className={`lg:col-span-5 ${isReversed ? 'lg:order-1' : ''}`}>
                  <SwissCard
                    pattern="none"
                    border={true}
                    borderWidth={4}
                    padding="lg"
                    hover="lift"
                    className="bg-white"
                  >
                    {/* Mockup Document - Swiss Style */}
                    <div className="space-y-4">
                      <div className="h-2 bg-muted w-3/4"></div>
                      <div className="h-2 bg-muted w-full"></div>
                      <div className="h-2 bg-muted w-5/6"></div>
                      {/* Highlighted Line - Black */}
                      <div className="h-4 bg-black flex items-center gap-3 px-4 border-2 border-black">
                        <Icon className="w-4 h-4 text-white" />
                        <div className="h-2 bg-white w-1/2"></div>
                      </div>
                      <div className="h-2 bg-muted w-4/5"></div>
                    </div>
                  </SwissCard>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

