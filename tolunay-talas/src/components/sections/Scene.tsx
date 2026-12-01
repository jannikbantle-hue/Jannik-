import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import type { ChapterId } from '../../config/site';
import { useMediaQuery, usePrefersReducedMotion } from '../../lib/hooks';

/**
 * Eine „Filmszene“: Auf großen Bildschirmen bleibt der Inhalt stehen, während
 * die Kamera die Station anfliegt – er taucht aus der Tiefe auf und fliegt beim
 * Weiterscrollen am Betrachter vorbei. Auf kleinen Bildschirmen normaler Fluss.
 */
export function PinnedScene({
  id,
  children,
  length = 190,
  className = '',
}: {
  id: ChapterId;
  children: ReactNode;
  /** Länge der Szene in vh (Desktop) */
  length?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const roomy = useMediaQuery('(min-width: 1024px) and (min-height: 680px)');
  const reduced = usePrefersReducedMotion();
  const pinned = roomy && !reduced;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const opacity = useTransform(scrollYProgress, [0, 0.14, 0.8, 0.97], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.14, 0.8, 1], [0.93, 1, 1, 1.12]);
  const blur = useTransform(scrollYProgress, [0, 0.14, 0.8, 1], [10, 0, 0, 12]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);

  if (!pinned) {
    return (
      <section id={id} data-chapter ref={ref} className={`relative z-10 py-28 md:py-36 ${className}`}>
        {children}
      </section>
    );
  }
  return (
    <section
      id={id}
      data-chapter
      ref={ref}
      className={`relative z-10 ${className}`}
      style={{ height: `${length}vh` }}
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div className="w-full will-change-transform" style={{ opacity, scale, filter }}>
          {children}
        </motion.div>
      </div>
    </section>
  );
}
