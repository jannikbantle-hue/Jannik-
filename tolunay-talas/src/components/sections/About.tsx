import { site } from '../../config/site';
import { useSectionNav } from '../../lib/hooks';
import { Button } from '../ui/Button';
import { Eyebrow, Headline, Reveal } from '../ui/Reveal';
import { Portrait } from './Hero';

/** Ausschließlich die vom Auftraggeber bestätigten beruflichen Stationen. */
const stations = [
  {
    tag: 'Aktuell',
    title: 'Edelmetallberatung',
    place: 'PKM Solutions',
    text: 'Beratung rund um Gold, Silber, Platin und Palladium.',
  },
  {
    tag: 'Zuvor',
    title: 'Immobilienbereich',
    place: 'Compass Premium',
    text: 'Frühere Tätigkeit im Immobilienumfeld.',
  },
  {
    tag: 'Laufend',
    title: 'Unternehmerische Aktivitäten',
    place: 'Vertriebs- und Investmentumfeld',
    text: 'Eigene Projekte und Zusammenarbeit mit Vertriebspartnern.',
  },
];

const values = [
  ['Vertrauen', 'Offene Gespräche, klare Aussagen, keine Versprechen, die sich nicht halten lassen.'],
  ['Kompetenz', 'Wissen aus der täglichen Arbeit mit Sachwerten und im Vertrieb.'],
  ['Weitblick', 'Entscheidungen werden an Jahren gemessen, nicht an Wochen.'],
  ['Unternehmergeist', 'Verantwortung übernehmen und Möglichkeiten aktiv gestalten.'],
];

export function About() {
  const go = useSectionNav();
  return (
    <section id="ueber-mich" data-chapter className="relative z-10 py-28 md:py-44">
      <div className="scrim-center pointer-events-none absolute inset-0" />
      <div className="shell relative grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <Eyebrow>Über mich</Eyebrow>
            </Reveal>
            <Headline
              className="display mt-6 text-[clamp(2.4rem,4.8vw,4.4rem)]"
              lines={[
                'Mehr als Beratung.',
                <>
                  Eine klare <em className="font-normal italic text-gold-light">Vision.</em>
                </>,
              ]}
            />
            <Reveal delay={0.2} className="mt-10 max-w-[17rem] lg:hidden">
              <Portrait />
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7">
          <Reveal>
            <p className="font-serif text-[1.55rem] leading-[1.4] text-snow md:text-[1.9rem]">
              Mein Name ist {site.name}. Als Unternehmer und Vertriebsprofi beschäftige ich mich
              mit der Frage, wie Menschen überlegt und langfristig mit ihrem Vermögen umgehen.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="lede mt-7">
              Heute bin ich als Edelmetallberater bei PKM Solutions tätig. Zuvor war ich im
              Immobilienbereich bei Compass Premium aktiv. Dazu kommen unternehmerische Aktivitäten
              im Vertriebs- und Investmentumfeld.
            </p>
            <p className="lede mt-5">
              Diese Stationen verbindet der Blick auf Sachwerte und die Überzeugung, dass gute
              Entscheidungen Zeit, Wissen und ein ehrliches Gespräch brauchen.
            </p>
          </Reveal>

          <ol className="mt-14 border-t border-gold/20">
            {stations.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 0.08}>
                  <div className="group grid gap-2 border-b border-gold/20 py-7 transition-colors duration-500 hover:bg-gold/[0.04] md:grid-cols-12 md:items-baseline md:gap-6 md:px-4">
                    <span className="label md:col-span-2">{s.tag}</span>
                    <div className="md:col-span-5">
                      <h3 className="font-serif text-[1.6rem] leading-tight text-snow">{s.title}</h3>
                      <p className="mt-1 text-[0.82rem] font-semibold uppercase tracking-[0.16em] text-gold-light/80">
                        {s.place}
                      </p>
                    </div>
                    <p className="text-[0.95rem] leading-relaxed text-snow/65 md:col-span-5">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <div className="mt-14 grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {values.map(([title, text], i) => (
              <Reveal key={title} delay={i * 0.07}>
                <div className="border-l border-gold/40 pl-5">
                  <h3 className="font-serif text-[1.45rem] text-snow">{title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-snow/65">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <Button variant="ghost" onClick={() => go('kontakt')}>
              Lernen wir uns kennen
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
