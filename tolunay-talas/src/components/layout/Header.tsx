import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { navigation, site, whatsappHref } from '../../config/site';
import { useSectionNav } from '../../lib/hooks';
import { lockScroll } from '../../lib/scroll';
import { Button } from '../ui/Button';
import { WhatsAppIcon } from '../ui/Art';

export function Header({ ready }: { ready: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const go = useSectionNav();
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const itemCls =
    'group relative py-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-snow/70 transition-colors duration-300 hover:text-snow';
  const underline =
    'absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-gold transition-transform duration-500 ease-lux group-hover:origin-left group-hover:scale-x-100';

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div
          className={`transition-all duration-700 ease-lux ${
            scrolled && !open
              ? 'border-b border-gold/10 bg-ink/70 backdrop-blur-xl'
              : 'border-b border-transparent'
          }`}
        >
          <div
            className={`shell flex items-center justify-between transition-all duration-700 ease-lux ${
              scrolled ? 'h-16' : 'h-20 md:h-24'
            }`}
          >
            <Link to="/" className="group flex items-center gap-3" aria-label={`${site.name} – Startseite`}>
              <span className="flex h-9 w-9 items-center justify-center border border-gold/50 font-serif text-[1.05rem] leading-none text-gold-light transition-colors duration-500 group-hover:border-gold-light">
                TT
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-[1.2rem] tracking-wide text-snow">{site.name}</span>
                <span className="mt-1 hidden text-[0.52rem] font-semibold uppercase tracking-[0.3em] text-gold/80 sm:block">
                  {site.tagline}
                </span>
              </span>
            </Link>

            <nav className="hidden items-center gap-9 lg:flex" aria-label="Hauptnavigation">
              {navigation.map((n) =>
                n.to ? (
                  <Link key={n.label} to={n.to} className={itemCls}>
                    {n.label}
                    <span className={underline} />
                  </Link>
                ) : (
                  <button key={n.label} type="button" onClick={() => go(n.section!)} className={itemCls}>
                    {n.label}
                    <span className={underline} />
                  </button>
                ),
              )}
            </nav>

            <div className="flex items-center gap-4">
              <div className="hidden lg:block">
                <Button variant="ghost" arrow={false} onClick={() => go('kontakt')} className="!px-5 !py-3">
                  Gespräch vereinbaren
                </Button>
              </div>
              <button
                type="button"
                className="relative flex h-11 w-11 items-center justify-center lg:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
                onClick={() => setOpen((o) => !o)}
              >
                <span
                  className={`absolute h-px w-6 bg-snow transition-transform duration-500 ease-lux ${
                    open ? 'rotate-45' : '-translate-y-[5px]'
                  }`}
                />
                <span
                  className={`absolute h-px w-6 bg-snow transition-transform duration-500 ease-lux ${
                    open ? '-rotate-45' : 'translate-y-[5px]'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menü"
            className="fixed inset-0 z-40 flex flex-col bg-ink/95 backdrop-blur-2xl lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="shell flex flex-1 flex-col justify-center gap-1 pt-24" aria-label="Mobile Navigation">
              {navigation.map((n, i) => {
                const cls =
                  'flex items-baseline gap-5 border-b border-snow/10 py-4 text-left font-serif text-[2.2rem] leading-none text-snow';
                const content = (
                  <>
                    <span className="label !text-[0.6rem] text-gold/70">0{i + 1}</span>
                    {n.label}
                  </>
                );
                return (
                  <motion.div
                    key={n.label}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.25 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {n.to ? (
                      <Link to={n.to} className={cls} onClick={() => setOpen(false)}>
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={`${cls} w-full`}
                        onClick={() => {
                          setOpen(false);
                          setTimeout(() => go(n.section!), 60);
                        }}
                      >
                        {content}
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </nav>
            <motion.div
              className="shell flex flex-col gap-3 pb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 border border-snow/20 py-4 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-snow"
              >
                <WhatsAppIcon className="h-4 w-4 text-gold-light" /> WhatsApp
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
