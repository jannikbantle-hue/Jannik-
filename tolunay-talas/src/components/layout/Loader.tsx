import { AnimatePresence, animate, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { site } from '../../config/site';
import { lockScroll } from '../../lib/scroll';
import { usePrefersReducedMotion } from '../../lib/hooks';

/** Filmischer Vorspann: Monogramm, Zähler, dann öffnen sich zwei Blenden. */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(true);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced) {
      setVisible(false);
      onDone();
      return;
    }
    lockScroll(true);
    const controls = animate(0, 100, {
      duration: 2.1,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => {
        if (counter.current) counter.current.textContent = String(Math.round(v)).padStart(3, '0');
      },
      onComplete: () => {
        setVisible(false);
        lockScroll(false);
        onDone();
      },
    });
    return () => {
      controls.stop();
      lockScroll(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const ease = [0.76, 0, 0.24, 1] as const;
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[90]"
          exit={{ opacity: 1 }}
          transition={{ duration: 1.3 }}
          role="status"
          aria-label="Website wird geladen"
        >
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-ink"
            exit={{ y: '-100%' }}
            transition={{ duration: 1.2, ease }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-ink"
            exit={{ y: '100%' }}
            transition={{ duration: 1.2, ease }}
          />
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-8"
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.5 }}
          >
            <svg viewBox="0 0 120 120" className="h-24 w-24 md:h-28 md:w-28" aria-hidden="true">
              <motion.rect
                x="6"
                y="6"
                width="108"
                height="108"
                fill="none"
                stroke="#C6A15B"
                strokeWidth="0.8"
                initial={{ pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 0.8 }}
                transition={{ duration: 1.9, ease: 'easeInOut' }}
              />
              <motion.path
                d="M28 40h30M43 40v44M62 40h30M77 40v44"
                fill="none"
                stroke="#E5CC91"
                strokeWidth="2.2"
                strokeLinecap="square"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, delay: 0.25, ease: 'easeInOut' }}
              />
            </svg>
            <motion.div
              className="flex flex-col items-center gap-3 text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.4 }}
            >
              <span className="font-serif text-2xl tracking-wide text-snow">{site.name}</span>
              <span className="label !text-[0.58rem] text-gold/80">{site.tagline}</span>
            </motion.div>
            <span
              ref={counter}
              className="absolute bottom-10 right-8 font-serif text-5xl tabular-nums text-snow/25 md:bottom-14 md:right-14 md:text-7xl"
            >
              000
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
