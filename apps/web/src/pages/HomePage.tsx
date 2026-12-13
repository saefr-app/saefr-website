import { useEffect } from 'react';
import CompareSection from '../components/sections/CompareSection';
import HeroSection from '../components/sections/HeroSection';
import { initLandingMotion } from '../lib/landing-motion';
import { useSeo } from '../lib/seo';

export default function HomePage() {
  useSeo({
    title: 'Saefr Photos — Self-Hosted, Privacy-First Photo Management',
    description:
      'Own your photo library on your own hardware. Open-source, self-hosted photo management with Docker Compose, background processing, and a live browser demo.',
  });

  useEffect(() => initLandingMotion(), []);

  return (
    <main id="main-content" tabIndex={-1}>
      <HeroSection />
      <CompareSection />
    </main>
  );
}
