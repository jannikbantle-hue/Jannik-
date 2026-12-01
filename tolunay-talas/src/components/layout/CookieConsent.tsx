import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useConsent } from '../../lib/consent';

export function CookieConsent({ ready }: { ready: boolean }) {
  const { bannerOpen, consent, save } = useConsent();
  const [details, setDetails] = useState(false);
  const [external, setExternal] = useState(false);

  useEffect(() => {
    if (bannerOpen) {
      setExternal(consent?.external ?? false);
      setDetails(Boolean(consent));
    }
  }, [bannerOpen, consent]);

  const btn =
    'px-4 py-3 text-[0.62rem] font-bold uppercase tracking-[0.18em] transition-colors duration-300 sm:px-5 sm:text-[0.66rem]';
  return (
    <AnimatePresence>
      {bannerOpen && ready && (
        <motion.section
          role="dialog"
          aria-label="Cookie-Einstellungen"
          aria-live="polite"
          className="glass fixed z-[70] mx-auto max-w-[64rem] p-4 sm:p-5 md:px-7"
          style={{
            left: 'max(1rem, env(safe-area-inset-left, 0px))',
            right: 'max(1rem, env(safe-area-inset-right, 0px))',
            bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))',
          }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40, transition: { duration: 0.35 } }}
          transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
            <p className="text-[0.84rem] leading-relaxed text-snow/70">
              <span className="mr-2 font-serif text-[1.15rem] text-snow">Ihre Privatsphäre.</span>
              Diese Website verwendet nur technisch notwendige Speicherungen.{' '}
              <span className="hidden sm:inline">
                Externe Inhalte wie die Terminbuchung werden erst nach Ihrer Zustimmung geladen.{' '}
              </span>
              Mehr in der{' '}
              <Link to="/datenschutz" className="text-gold-light underline underline-offset-4">
                Datenschutzerklärung
              </Link>
              .
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button type="button" className={`${btn} bg-gold text-ink hover:bg-gold-light`} onClick={() => save(true)}>
                Alle akzeptieren
              </button>
              <button
                type="button"
                className={`${btn} border border-snow/25 text-snow hover:border-gold`}
                onClick={() => save(details ? external : false)}
              >
                {details ? 'Auswahl speichern' : 'Nur notwendige'}
              </button>
              {!details && (
                <button type="button" className={`${btn} text-snow/60 hover:text-gold-light`} onClick={() => setDetails(true)}>
                  Einstellungen
                </button>
              )}
            </div>
          </div>

          {details && (
            <div className="mt-5 grid gap-3 border-t border-snow/10 pt-5 text-[0.84rem] sm:grid-cols-2">
              <label className="flex items-start gap-3 text-snow/60">
                <input type="checkbox" checked disabled className="mt-1 accent-[#C6A15B]" />
                <span>
                  <span className="block font-semibold text-snow/85">Notwendig</span>
                  Speichert Ihre Auswahl in diesem Hinweis. Immer aktiv.
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-snow/60">
                <input
                  id="consent-external"
                  type="checkbox"
                  checked={external}
                  onChange={(e) => setExternal(e.target.checked)}
                  className="mt-1 accent-[#C6A15B]"
                />
                <span>
                  <span className="block font-semibold text-snow/85">Externe Inhalte</span>
                  Terminbuchung über einen Drittanbieter (Calendly).
                </span>
              </label>
            </div>
          )}

        </motion.section>
      )}
    </AnimatePresence>
  );
}
