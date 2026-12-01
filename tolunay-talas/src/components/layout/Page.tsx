import { motion } from 'framer-motion';
import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import { scrollToTop } from '../../lib/scroll';
import { Eyebrow, Headline, Reveal } from '../ui/Reveal';
import { Footer } from './Footer';

const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Seitenübergang: Beim Verlassen schließt sich ein Vorhang von unten, beim
 * Betreten öffnet er sich nach oben. Der Inhalt selbst wird nur überblendet
 * (keine Transformation, damit `position: sticky` in den Szenen funktioniert).
 */
export function Page({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    scrollToTop();
  }, []);
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[65] origin-top bg-coal"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <span className="absolute inset-x-0 bottom-0 h-px bg-gold" />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[65] origin-bottom bg-coal"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <span className="absolute inset-x-0 top-0 h-px bg-gold" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        <main id="inhalt">{children}</main>
        <Footer />
      </motion.div>
    </>
  );
}

/** Kopfbereich und Lesefläche für Unterseiten. */
export function SubPage({
  eyebrow,
  title,
  intro,
  children,
  narrow,
}: {
  eyebrow: string;
  title: ReactNode[];
  intro?: ReactNode;
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <div className="relative z-10 pb-28 pt-40 md:pt-52">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/85 to-ink/95" />
      <div className={`shell relative ${narrow ? '!max-w-[54rem]' : ''}`}>
        <Reveal>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
        <Headline
          as="h1"
          className="display mt-6 text-[clamp(2.5rem,6vw,5.4rem)]"
          lines={title}
          delay={0.35}
        />
        {intro && (
          <Reveal delay={0.5}>
            <div className="lede mt-7 max-w-2xl">{intro}</div>
          </Reveal>
        )}
        <div className="hairline my-12 md:my-16" />
        {children}
      </div>
    </div>
  );
}
