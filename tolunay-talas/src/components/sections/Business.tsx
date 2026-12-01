import { Handshake, MessagesSquare, Sprout, Target } from 'lucide-react';
import { useSectionNav } from '../../lib/hooks';
import { Button } from '../ui/Button';
import { Eyebrow, Headline, Reveal } from '../ui/Reveal';
import { Tilt } from '../ui/Tilt';

const pillars = [
  {
    icon: Sprout,
    title: 'Persönliche Entwicklung',
    text: 'Wer andere überzeugen will, arbeitet zuerst an sich selbst: an Wissen, Auftreten und Haltung.',
  },
  {
    icon: Target,
    title: 'Vertriebsorientiertes Arbeiten',
    text: 'Zuhören, verstehen, ehrlich einordnen. Vertrieb ist ein Handwerk, das sich lernen lässt.',
  },
  {
    icon: Handshake,
    title: 'Teamaufbau',
    text: 'Verantwortung übernehmen und andere Menschen auf ihrem eigenen Weg begleiten.',
  },
  {
    icon: MessagesSquare,
    title: 'Austausch und Zusammenarbeit',
    text: 'Regelmäßiger Austausch auf Augenhöhe, in dem Erfahrungen offen geteilt werden.',
  },
];

export function Business() {
  const go = useSectionNav();
  return (
    <section id="zusammenarbeit" data-chapter className="relative z-10 py-32 md:py-48">
      <div className="scrim-center pointer-events-none absolute inset-0" />
      <div className="shell relative">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Reveal>
            <Eyebrow>Zusammenarbeit</Eyebrow>
          </Reveal>
          <Headline
            className="display mt-6 text-[clamp(2.5rem,5.4vw,5rem)]"
            lines={[
              'Gemeinsam wachsen.',
              <>
                Unternehmerisch <em className="font-normal italic text-gold-light">denken.</em>
              </>,
            ]}
          />
          <Reveal delay={0.15}>
            <p className="lede mt-7 max-w-2xl">
              Für Menschen, die im Vertrieb mehr sehen als eine Tätigkeit: die Möglichkeit, sich
              persönlich weiterzuentwickeln und gemeinsam mit anderen etwas aufzubauen.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {pillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08} className="h-full">
              <Tilt className="h-full">
                <article className="glass group flex h-full flex-col p-8" data-cursor>
                  <p.icon
                    aria-hidden="true"
                    className="h-7 w-7 text-gold transition-colors duration-500 group-hover:text-gold-light"
                    strokeWidth={1.2}
                  />
                  <h3 className="mt-8 font-serif text-[1.6rem] leading-[1.15] text-snow">{p.title}</h3>
                  <p className="mt-4 text-[0.93rem] leading-relaxed text-snow/65">{p.text}</p>
                  <span className="mt-auto block pt-8">
                    <span className="block h-px w-10 bg-gold/50 transition-all duration-700 ease-lux group-hover:w-full group-hover:bg-gold-light" />
                  </span>
                </article>
              </Tilt>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16 flex flex-col items-center gap-6 text-center">
          <Button onClick={() => go('kontakt', 'Zusammenarbeit im Vertrieb')}>
            Interesse an einer Zusammenarbeit?
          </Button>
          <p className="max-w-xl text-[0.78rem] leading-relaxed text-ash">
            Eine Zusammenarbeit im Vertrieb ist mit persönlichem Einsatz und unternehmerischem
            Risiko verbunden. Einkommen oder Ergebnisse werden nicht zugesagt.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
