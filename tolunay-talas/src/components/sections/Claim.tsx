import { motion, useScroll, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { site } from '../../config/site';
import { useMediaQuery, usePrefersReducedMotion } from '../../lib/hooks';

function Word({
  children,
  progress,
  range,
  gold,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  gold: boolean;
}) {
  const opacity = useTransform(progress, range, [0.1, 1]);
  const y = useTransform(progress, range, [14, 0]);
  return (
    <motion.span
      className={`mr-[0.24em] inline-block ${gold ? 'italic text-gold-light' : ''}`}
      style={{ opacity, y }}
    >
      {children}
    </motion.span>
  );
}

/** Der Leitsatz – Wort für Wort vom Scrollen freigelegt, während die Kamera durch die Tore fliegt. */
export function Claim() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const tall = useMediaQuery('(min-height: 520px)');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const out = useTransform(scrollYProgress, [0.82, 1], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.82, 1], [0.96, 1, 1.16]);

  const lines = site.claim.map((l) => l.split(' '));
  const total = lines.flat().length;
  let index = 0;

  const text = (animated: boolean) => (
    <p className="display mx-auto max-w-[17ch] text-center text-[clamp(2.3rem,6.6vw,6rem)]">
      {lines.map((words, li) => (
        <span key={li} className="block">
          {words.map((w) => {
            const i = index++;
            const start = 0.08 + (i / total) * 0.55;
            return animated ? (
              <Word key={i} progress={scrollYProgress} range={[start, start + 0.1]} gold={li === 1}>
                {w}
              </Word>
            ) : (
              <span key={i} className={`mr-[0.24em] inline-block ${li === 1 ? 'italic text-gold-light' : ''}`}>
                {w}
              </span>
            );
          })}
        </span>
      ))}
    </p>
  );

  if (reduced || !tall) {
    return (
      <section id="leitsatz" data-chapter ref={ref} className="relative z-10 py-40">
        <div className="shell">{text(false)}</div>
      </section>
    );
  }

  return (
    <section
      id="leitsatz"
      data-chapter
      ref={ref}
      className="relative z-10 h-[230vh]"
      aria-label="Leitsatz"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="scrim-center pointer-events-none absolute inset-0" />
        <motion.div className="shell relative" style={{ opacity: out, scale }}>
          <div className="mb-10 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-gold/70" />
            <span className="label">Leitsatz</span>
            <span className="h-px w-10 bg-gold/70" />
          </div>
          {text(true)}
        </motion.div>
      </div>
    </section>
  );
}
