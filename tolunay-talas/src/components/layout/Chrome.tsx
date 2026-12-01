import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { chapters, whatsappHref } from '../../config/site';
import { useChapterIndex, useFinePointer, usePrefersReducedMotion } from '../../lib/hooks';
import { scrollState, scrollToId } from '../../lib/scroll';
import { WhatsAppIcon } from '../ui/Art';

/** Goldene Fortschrittslinie + Kinobalken, die sich bei schnellem Scrollen schließen. */
export function Progress() {
  const line = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    let raf = 0;
    let bars = 0;
    const tick = () => {
      if (line.current) line.current.style.transform = `scaleX(${scrollState.progress})`;
      const target = reduced ? 0 : Math.min(Math.abs(scrollState.velocity) * 1.1, 46);
      bars += (target - bars) * 0.08;
      const h = `${bars.toFixed(1)}px`;
      if (top.current) top.current.style.height = h;
      if (bottom.current) bottom.current.style.height = h;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div aria-hidden="true">
      <div ref={top} className="pointer-events-none fixed inset-x-0 top-0 z-[45] bg-black" />
      <div ref={bottom} className="pointer-events-none fixed inset-x-0 bottom-0 z-[45] bg-black" />
      <div
        ref={line}
        className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-gold-deep via-gold to-gold-light"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/** Kapitelanzeige am rechten Rand (nur Startseite, ab Desktop). */
export function ChapterRail({ ready }: { ready: boolean }) {
  const index = useChapterIndex();
  if (index < 0) return null;
  return (
    <motion.nav
      aria-label="Kapitel"
      className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-[0.85rem] xl:flex"
      initial={{ opacity: 0, x: 20 }}
      animate={ready ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 1, delay: 0.9 }}
    >
      {chapters.map((c, i) => {
        const active = i === index;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => scrollToId(c.id)}
            aria-current={active ? 'true' : undefined}
            className="group flex items-center gap-3"
          >
            <span
              className={`text-[0.58rem] font-semibold uppercase tracking-[0.24em] transition-all duration-500 ${
                active
                  ? 'translate-x-0 text-gold-light opacity-0 group-hover:opacity-100 2xl:opacity-100'
                  : 'translate-x-2 text-snow/70 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
              }`}
            >
              {c.label}
            </span>
            <span
              className={`h-px transition-all duration-500 ease-lux ${
                active ? 'w-9 bg-gold-light' : 'w-4 bg-snow/30 group-hover:w-6 group-hover:bg-gold'
              }`}
            />
          </button>
        );
      })}
    </motion.nav>
  );
}

/** Dezenter goldener Ring, der dem Mauszeiger folgt (nur mit Maus). */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 26, mass: 0.5 });
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (!fine || reduced) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as Element | null;
      setHover(Boolean(t?.closest?.('a, button, [data-cursor], input, select, textarea, label')));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [fine, reduced, x, y]);

  if (!fine || reduced) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[80] -ml-5 -mt-5 h-10 w-10 rounded-full border border-gold/60 mix-blend-screen"
      style={{ x: sx, y: sy }}
      animate={{ scale: hover ? 1.7 : 1, opacity: hover ? 0.9 : 0.45 }}
      transition={{ duration: 0.35 }}
    />
  );
}

/** Schwebender WhatsApp-Kontakt – erscheint nach dem ersten Scrollen. */
export function FloatingWhatsApp() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <motion.a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Kontakt über WhatsApp aufnehmen"
      className="glass group fixed z-40 flex h-14 items-center gap-3 rounded-full px-[1.05rem] text-snow"
      style={{
        right: 'max(1.25rem, env(safe-area-inset-right, 0px))',
        bottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))',
      }}
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 24, pointerEvents: show ? 'auto' : 'none' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      tabIndex={show ? 0 : -1}
    >
      <WhatsAppIcon className="h-6 w-6 text-gold-light" />
      <span className="hidden pr-1 text-[0.66rem] font-bold uppercase tracking-[0.2em] md:block">
        WhatsApp
      </span>
    </motion.a>
  );
}
