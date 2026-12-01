import { Link } from 'react-router-dom';
import { mailHref, navigation, site, whatsappHref } from '../../config/site';
import { useConsent } from '../../lib/consent';
import { useSectionNav } from '../../lib/hooks';

export function RiskNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[0.78rem] leading-relaxed text-ash ${className}`}>
      <strong className="font-semibold text-snow/70">Hinweis:</strong> Die Inhalte dieser Website
      dienen ausschließlich der allgemeinen Information. Sie stellen weder eine Anlage-, Rechts-
      oder Steuerberatung noch eine Aufforderung zum Kauf oder Verkauf von Finanzinstrumenten,
      Edelmetallen oder Immobilien dar. Jede Kapitalanlage ist mit Risiken verbunden und kann zum
      Verlust des eingesetzten Kapitals führen. Edelmetalle und Immobilien unterliegen
      Wertschwankungen. Wertentwicklungen der Vergangenheit sind kein verlässlicher Indikator für
      die Zukunft.
    </p>
  );
}

export function Footer() {
  const go = useSectionNav();
  const { openBanner } = useConsent();
  const link = 'text-snow/65 transition-colors duration-300 hover:text-gold-light';
  return (
    <footer className="relative z-10 border-t border-gold/15 bg-ink/90 backdrop-blur-xl">
      <div className="shell grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <p className="font-serif text-[2rem] leading-tight text-snow">{site.name}</p>
          <p className="label mt-2 !text-[0.6rem]">{site.tagline}</p>
          <p className="mt-6 max-w-sm font-serif text-[1.35rem] italic leading-snug text-snow/70">
            „{site.claim.join(' ')}“
          </p>
        </div>
        <nav className="md:col-span-3" aria-label="Fußnavigation">
          <p className="label mb-5">Navigation</p>
          <ul className="space-y-3 text-[0.95rem]">
            {navigation.map((n) => (
              <li key={n.label}>
                {n.to ? (
                  <Link to={n.to} className={link}>
                    {n.label}
                  </Link>
                ) : (
                  <button type="button" className={link} onClick={() => go(n.section!)}>
                    {n.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="label mb-5">Kontakt</p>
          <ul className="space-y-3 text-[0.95rem]">
            <li>
              <a className={link} href={mailHref()}>
                {site.contact.email}
              </a>
            </li>
            <li>
              <a className={link} href={whatsappHref()} target="_blank" rel="noopener noreferrer">
                WhatsApp · {site.contact.phoneDisplay}
              </a>
            </li>
            <li>
              <button type="button" className={link} onClick={() => go('kontakt')}>
                Persönliches Gespräch vereinbaren
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="shell pb-10">
        <div className="hairline mb-8" />
        <RiskNote className="max-w-4xl" />
        <div className="mt-8 flex flex-col gap-4 text-[0.78rem] text-ash md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. Alle Rechte vorbehalten.
          </p>
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            <li>
              <Link to="/impressum" className={link}>
                Impressum
              </Link>
            </li>
            <li>
              <Link to="/datenschutz" className={link}>
                Datenschutz
              </Link>
            </li>
            <li>
              <button type="button" className={link} onClick={openBanner}>
                Cookie-Einstellungen
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
