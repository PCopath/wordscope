'use client';

import {
  HeroSection,
  ValueProposition,
  HowItWorksPreview,
  KeyFeatures,
  LearningFeatures,
  UseCases,
  FAQPreview,
  FinalCTA,
} from './components/landing';
import { Header, Footer } from './components';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        <HeroSection />
        <HowItWorksPreview />
        <ValueProposition />
        <KeyFeatures />
        <LearningFeatures />
        <UseCases />
        <FAQPreview />
        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}
