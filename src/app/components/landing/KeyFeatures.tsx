'use client';

import { Zap, Globe } from 'lucide-react';
import { SwissCard, SwissSectionNumber } from '@/components/swiss';

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Instant word lookups powered by advanced AI technology. No waiting, no delays - just seamless learning as you read.',
  },
  {
    icon: Globe,
    title: 'Multi-Language Support',
    description: 'Learn words in multiple language pairs. Whether you\'re studying English, Spanish, French, or more - we\'ve got you covered.',
  },
];

export default function KeyFeatures() {
  return (
    <section id="features" className="relative bg-white border-b-4 border-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-dots" />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32">
        {/* Section Header */}
        <div className="mb-24">
          <SwissSectionNumber number="03" label="FEATURES" className="mb-8" />
          <h2 className="swiss-heading-lg max-w-4xl">
            POWERFUL FEATURES FOR EFFECTIVE LEARNING
          </h2>
          <p className="swiss-body text-lg mt-6 max-w-2xl">
            Cutting-edge technology meets intuitive design to give you the best language learning experience.
          </p>
        </div>

        {/* Asymmetric Grid - 2 columns with alternating layout */}
        <div className="space-y-24 md:space-y-32">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isReversed = index % 2 === 1;
            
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
                    pattern="grid"
                    border={true}
                    borderWidth={4}
                    padding="lg"
                    hover="none"
                    className="bg-muted"
                  >
                    <div className="flex items-center gap-6 mb-8">
                      <div className="w-20 h-20 border-4 border-black flex items-center justify-center group-hover:border-accent group-hover:bg-accent transition-all duration-150">
                        <Icon className="w-10 h-10 group-hover:text-white transition-colors duration-150" />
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
                    pattern="diagonal"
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
                      {/* Highlighted Line - Accent */}
                      <div className="h-4 bg-accent flex items-center gap-3 px-4 border-2 border-black">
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
