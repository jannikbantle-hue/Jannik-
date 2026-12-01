import type { ChapterId, Interest } from '../../config/site';
import { useSectionNav } from '../../lib/hooks';
import { Art, type ArtKind } from '../ui/Art';
import { Button } from '../ui/Button';
import { Eyebrow, Headline, Reveal } from '../ui/Reveal';
import { Tilt } from '../ui/Tilt';
import { PinnedScene } from './Scene';

interface Theme {
  id: ChapterId;
  letter: string;
  kind: ArtKind;
  interest: Interest;
  title: string[];
  text: string;
  topics: string[];
  side: 'left' | 'right';
  /** Echtes Foto für diesen Bereich (z. B. '/images/edelmetalle.jpg') */
  image?: string;
}

const themes: Theme[] = [
  {
    id: 'edelmetalle',
    letter: 'A',
    kind: 'Edelmetalle',
    interest: 'Edelmetalle',
    title: ['Edelmetalle'],
    text: 'Gold, Silber, Platin und Palladium sind greifbare Werte mit sehr unterschiedlichem Charakter. Im persönlichen Gespräch ordnen wir ein, welche Rolle Edelmetalle in Ihrer Vermögensstruktur spielen können, und sprechen offen über Kosten, Lagerung und Preisschwankungen.',
    topics: ['Gold und Silber', 'Platin und Palladium', 'Lagerung und Verfügbarkeit'],
    side: 'left',
  },
  {
    id: 'immobilien',
    letter: 'B',
    kind: 'Immobilien',
    interest: 'Immobilien',
    title: ['Immobilien'],
    text: 'Eine Immobilie ist eine Entscheidung für viele Jahre. Ich teile mein Wissen zu Kapitalanlage, Lage und langfristigen Perspektiven, damit Sie die richtigen Fragen stellen, bevor Sie sich festlegen.',
    topics: ['Kapitalanlage', 'Langfristige Perspektiven', 'Immobilienwissen'],
    side: 'right',
  },
  {
    id: 'vermoegensaufbau',
    letter: 'C',
    kind: 'Vermögensaufbau',
    interest: 'Vermögensaufbau',
    title: ['Vermögens-', 'aufbau'],
    text: 'Vermögen wächst aus einem Plan, der zu Ihrem Leben passt. Gemeinsam betrachten wir Ziele, Zeithorizont und Diversifikation und entwickeln daraus eine Struktur, die Sie verstehen und mittragen.',
    topics: ['Strategische Planung', 'Diversifikation', 'Langfristige finanzielle Ziele'],
    side: 'left',
  },
];

function ThemeScene({ theme }: { theme: Theme }) {
  const go = useSectionNav();
  const right = theme.side === 'right';
  return (
    <PinnedScene id={theme.id}>
      <div
        className={`pointer-events-none absolute inset-y-0 hidden w-[68%] lg:block ${
          right ? 'scrim-right right-0' : 'scrim-left left-0'
        }`}
      />
      {/* Fenster zur 3D-Szene auf kleinen Bildschirmen */}
      <div className="h-[38svh] lg:hidden" aria-hidden="true" />
      <div className="scrim-up pointer-events-none absolute inset-x-0 bottom-0 top-[26svh] lg:hidden" />

      <div className="shell relative">
        <div className={`max-w-[35rem] ${right ? 'lg:ml-auto' : ''}`}>
          <Reveal>
            <div className="flex items-center gap-5">
              <span className="font-serif text-[3.2rem] italic leading-none text-gold/80">
                {theme.letter}
              </span>
              <Eyebrow>Sachwerte und Strategie</Eyebrow>
            </div>
          </Reveal>
          <Headline
            className="display mt-5 text-[clamp(2.7rem,5.6vw,5.2rem)]"
            lines={theme.title}
          />
          <Reveal delay={0.12}>
            <p className="lede mt-6">{theme.text}</p>
          </Reveal>

          <Reveal delay={0.2} className="mt-8">
            <div className="grid items-stretch gap-5 sm:grid-cols-[13rem_1fr]">
              <Tilt>
                <div className="group h-full border border-gold/20" data-cursor>
                  <Art
                    kind={theme.kind}
                    image={theme.image}
                    alt={theme.title.join('')}
                    className="aspect-[4/3] h-full w-full"
                  />
                </div>
              </Tilt>
              <ul className="flex flex-col justify-center divide-y divide-gold/15 border-y border-gold/15">
                {theme.topics.map((t) => (
                  <li
                    key={t}
                    className="group flex items-center justify-between gap-4 py-[0.8rem] text-[0.95rem] text-snow/80 transition-colors duration-300 hover:text-gold-light"
                  >
                    {t}
                    <span className="h-px w-5 bg-gold/50 transition-all duration-500 ease-lux group-hover:w-9 group-hover:bg-gold-light" />
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.28} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button onClick={() => go('kontakt', theme.interest)}>Persönliche Beratung anfragen</Button>
            <span className="text-[0.74rem] leading-snug text-ash">
              Sachwerte unterliegen Wertschwankungen.
            </span>
          </Reveal>
        </div>
      </div>
    </PinnedScene>
  );
}

export function Investment() {
  return (
    <>
      {themes.map((t) => (
        <ThemeScene key={t.id} theme={t} />
      ))}
    </>
  );
}
