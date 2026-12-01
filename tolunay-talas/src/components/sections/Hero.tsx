import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { site } from '../../config/site';
import { useSectionNav } from '../../lib/hooks';
import { Button } from '../ui/Button';
import { Headline } from '../ui/Reveal';
import { Tilt } from '../ui/Tilt';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Rahmen für das Porträt. Solange kein Foto hinterlegt ist: neutraler Platzhalter. */
export function Portrait({
  className = '',
  id,
  open = false,
}: {
  className?: string;
  id?: string;
  /** Offener Rahmen: Solange das Foto fehlt, scheint die 3D-Szene hindurch */
  open?: boolean;
}) {
  const framed = site.portrait || !open;
  return (
    <div id={id} className={`relative ${className}`}>
      <span className="absolute -left-3 -top-3 h-10 w-10 border-l border-t border-gold/70" />
      <span className="absolute -bottom-3 -right-3 h-10 w-10 border-b border-r border-gold/70" />
      <div
        className={`relative aspect-[4/5] overflow-hidden ${
          framed ? 'glass' : 'border border-gold/25 bg-ink/10'
        }`}
      >
        {site.portrait ? (
          <img
            src={site.portrait}
            alt={`Porträt von ${site.name}`}
            className="h-full w-full object-cover"
          />
        ) : open ? (
          <span className="label absolute left-5 top-5 !text-[0.52rem] text-snow/45">
            Porträt folgt
          </span>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-5 bg-gradient-to-b from-coal/40 to-ink/70">
            <span className="font-serif text-[5.5rem] leading-none text-gold/70">TT</span>
            <span className="h-px w-12 bg-gold/50" />
            <span className="label !text-[0.56rem] text-snow/50">Porträt folgt</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/90 to-transparent p-5 pt-14">
          <span className="font-serif text-[1.35rem] leading-none text-snow">{site.name}</span>
          <span className="label !text-[0.52rem]">Unternehmer</span>
        </div>
      </div>
    </div>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const go = useSectionNav();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -170]);

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 26 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1.1, delay, ease: EASE },
  });

  return (
    <section
      id="top"
      data-chapter
      ref={ref}
      className="relative z-10 flex min-h-[100svh] items-end overflow-hidden pb-24 pt-32 lg:items-center lg:pb-0 lg:pt-0"
    >
      <div className="scrim-up pointer-events-none absolute inset-x-0 bottom-0 h-[75%] lg:hidden" />
      <div className="scrim-left pointer-events-none absolute inset-0 hidden lg:block" />

      <motion.div
        className="shell relative grid items-center gap-12 lg:grid-cols-12"
        style={{ opacity, scale, y }}
      >
        <div className="lg:col-span-8">
          <motion.div className="mb-7 flex items-center gap-4" {...fade(0.15)}>
            <span className="h-px w-10 bg-gold/70" />
            <span className="label">{site.tagline}</span>
          </motion.div>

          <Headline
            as="h1"
            play={ready}
            delay={0.25}
            className="display text-[clamp(2.7rem,7.2vw,6.6rem)]"
            lines={[
              'Strategisch denken.',
              <>
                Werte <em className="font-normal italic text-gold-light">schaffen.</em>
              </>,
              'Zukunft gestalten.',
            ]}
          />

          <motion.p className="lede mt-8 max-w-[34rem]" {...fade(0.75)}>
            Ich unterstütze Menschen dabei, sich mit Sachwerten, strategischen Entscheidungen und
            unternehmerischen Möglichkeiten langfristig auseinanderzusetzen.
          </motion.p>

          <motion.div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-5" {...fade(0.95)}>
            <Button onClick={() => go('kontakt')}>Persönliches Gespräch vereinbaren</Button>
            <Button variant="text" onClick={() => go('ueber-mich')}>
              Mehr über mich erfahren
            </Button>
          </motion.div>
        </div>

        <motion.div
          className="hidden justify-self-end lg:col-span-4 lg:block"
          style={{ y: portraitY }}
          initial={{ opacity: 0, x: 40 }}
          animate={ready ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 1.4, delay: 0.7, ease: EASE }}
        >
          <Tilt max={7}>
            <Portrait id="hero-portrait" open className="w-[clamp(15rem,21vw,19.5rem)]" />
          </Tilt>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
        style={{ opacity }}
        aria-hidden="true"
      >
        <span className="label !text-[0.56rem] text-snow/50">Scrollen</span>
        <span className="scroll-cue block h-12 w-px bg-gold" />
      </motion.div>
    </section>
  );
}
