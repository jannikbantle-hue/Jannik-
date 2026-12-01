import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { About } from '../components/sections/About';
import { Business } from '../components/sections/Business';
import { Claim } from '../components/sections/Claim';
import { Contact } from '../components/sections/Contact';
import { Hero } from '../components/sections/Hero';
import { InsightsTeaser } from '../components/sections/InsightsTeaser';
import { Investment } from '../components/sections/Investment';
import { site } from '../config/site';
import { useSeo } from '../lib/hooks';
import { scrollToId } from '../lib/scroll';

export default function Home({ ready }: { ready: boolean }) {
  const location = useLocation();
  useSeo({ path: '/' });

  // Sprung zu einem Abschnitt, wenn von einer Unterseite aus navigiert wurde
  useEffect(() => {
    const id = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!id) return;
    const t = setTimeout(() => scrollToId(id, true), 500);
    return () => clearTimeout(t);
  }, [location.state]);

  // Strukturierte Daten für Suchmaschinen
  useEffect(() => {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.name,
      jobTitle: 'Unternehmer und Edelmetallberater',
      description: site.description,
      url: site.url || window.location.origin,
      knowsAbout: ['Edelmetalle', 'Immobilien', 'Vermögensaufbau', 'Vertrieb'],
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, []);

  return (
    <>
      <Hero ready={ready} />
      <Claim />
      <About />
      <Investment />
      <Business />
      <InsightsTeaser />
      <Contact />
    </>
  );
}
