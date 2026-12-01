import { motion } from 'framer-motion';
import type { ElementType, ReactNode } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Blendet Inhalte beim Erreichen des Sichtbereichs weich ein. */
export function Reveal({
  children,
  delay = 0,
  y = 30,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Überschrift, deren Zeilen einzeln hinter einer Maske hervorfahren.
 * `play` steuert die Animation von außen (z. B. nach dem Intro); ohne `play`
 * startet sie, sobald die Überschrift sichtbar wird.
 */
export function Headline({
  lines,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  play,
}: {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  delay?: number;
  play?: boolean;
}) {
  const hidden = { y: '112%', rotate: 3 };
  const shown = { y: '0%', rotate: 0 };
  return (
    <Tag className={className}>
      {lines.map((line, i) => {
        const transition = { duration: 1.25, delay: delay + i * 0.11, ease: EASE };
        return (
          <span key={i} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
            {play === undefined ? (
              <motion.span
                className="block origin-left will-change-transform"
                initial={hidden}
                whileInView={shown}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={transition}
              >
                {line}
              </motion.span>
            ) : (
              <motion.span
                className="block origin-left will-change-transform"
                initial={hidden}
                animate={play ? shown : hidden}
                transition={transition}
              >
                {line}
              </motion.span>
            )}
          </span>
        );
      })}
    </Tag>
  );
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="h-px w-10 bg-gold/70" />
      <span className="label">{children}</span>
    </div>
  );
}
