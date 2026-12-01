import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ChapterRail, Cursor, FloatingWhatsApp, Progress } from './components/layout/Chrome';
import { CookieConsent } from './components/layout/CookieConsent';
import { Header } from './components/layout/Header';
import { Loader } from './components/layout/Loader';
import { Page } from './components/layout/Page';
import { usePrefersReducedMotion } from './lib/hooks';
import { startScroll, stopScroll } from './lib/scroll';
import Home from './pages/Home';
import { InsightArticle, InsightsIndex } from './pages/Insights';
import { Datenschutz, Impressum } from './pages/Legal';
import NotFound from './pages/NotFound';
import SceneCanvas from './three/SceneCanvas';

export default function App() {
  const location = useLocation();
  const reduced = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    startScroll(reduced);
    return stopScroll;
  }, [reduced]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#inhalt"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-gold px-4 py-3 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink transition-transform focus:translate-y-0"
      >
        Zum Inhalt springen
      </a>
      <SceneCanvas />
      <div className="grain" aria-hidden="true" />
      <Loader onDone={() => setReady(true)} />
      <Progress />
      <Cursor />
      <Header ready={ready} />
      <ChapterRail ready={ready} />

      <AnimatePresence mode="wait" initial={false}>
        <Page key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home ready={ready} />} />
            <Route path="/insights" element={<InsightsIndex />} />
            <Route path="/insights/:slug" element={<InsightArticle />} />
            <Route path="/impressum" element={<Impressum />} />
            <Route path="/datenschutz" element={<Datenschutz />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Page>
      </AnimatePresence>

      <FloatingWhatsApp />
      <CookieConsent ready={ready} />
    </MotionConfig>
  );
}
