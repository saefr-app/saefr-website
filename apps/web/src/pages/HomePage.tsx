import { useEffect } from 'react';
import CompareSection from '../components/sections/CompareSection';
import HeroSection from '../components/sections/HeroSection';
import { initLandingMotion } from '../lib/landing-motion';
import { useSeo } from '../lib/seo';

export default function HomePage() {
  useSeo({
    title: 'Saefr - Home',
    description:
      'Private, open-source photo management you can host yourself. The current Alpha supports photos on Linux, with video planned.',
  });

  useEffect(() => initLandingMotion(), []);

  return (
    <main id="main-content" tabIndex={-1}>
      <HeroSection />
      <CompareSection />
    </main>
  );
}
