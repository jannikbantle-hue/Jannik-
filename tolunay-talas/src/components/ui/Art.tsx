import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export type ArtKind =
  | 'Edelmetalle'
  | 'Immobilien'
  | 'Vermögensaufbau'
  | 'Finanzmärkte'
  | 'Unternehmertum'
  | 'Persönliche Entwicklung';

const stroke = { fill: 'none', stroke: '#C6A15B', strokeWidth: 1.1 } as const;
const soft = { ...stroke, strokeOpacity: 0.45 } as const;
const bright = { ...stroke, stroke: '#E5CC91', strokeWidth: 1.4 } as const;

function bar(x: number, y: number, w = 96): string {
  // isometrischer Barren
  const d = 26;
  return `M${x} ${y}h${w}l${d} -${d * 0.55}h-${w}z M${x} ${y}l10 22h${w - 20}l10 -22 M${x + w} ${y}l${d} -${d * 0.55}l-8 20l-${d - 2} ${d * 0.55 + 2}`;
}

const arts: Record<ArtKind, ReactNode> = {
  Edelmetalle: (
    <>
      <path d={bar(92, 196)} {...stroke} />
      <path d={bar(198, 196)} {...stroke} />
      <path d={bar(145, 158)} {...bright} />
      <ellipse cx="300" cy="92" rx="34" ry="34" {...soft} />
      <ellipse cx="300" cy="92" rx="25" ry="25" {...stroke} />
      <path d="M40 232h320" {...soft} />
    </>
  ),
  Immobilien: (
    <>
      <path d="M40 236h320" {...soft} />
      <path d="M70 236v-70h44v70 M114 236v-118h52v118 M166 236v-158h46v158" {...stroke} />
      <path d="M212 236V56l54 22v158" {...bright} />
      <path d="M266 236v-96h40v96 M306 236v-58h34v58" {...stroke} />
      <path
        d="M126 136h28M126 156h28M126 176h28M126 196h28M178 100h22M178 124h22M178 148h22M178 172h22M178 196h22M226 96l26 9M226 122l26 6M226 148l26 4M226 174h26M226 200h26"
        {...soft}
      />
    </>
  ),
  Vermögensaufbau: (
    <>
      <path d="M40 236h320" {...soft} />
      <path d="M64 236v-22h44v-24h44v-26h44v-28h44v-30h44v-34h44" {...bright} />
      <path d="M108 236v-22M152 236v-46M196 236v-72M240 236v-100M284 236v-130M328 236v-164" {...soft} />
      <circle cx="328" cy="72" r="5" {...bright} />
      <circle cx="328" cy="72" r="16" {...soft} />
    </>
  ),
  Finanzmärkte: (
    <>
      <path d="M40 236h320M40 190h320M40 144h320M40 98h320" {...soft} strokeDasharray="2 7" />
      <polyline points="48,188 86,170 118,196 152,150 188,164 220,118 252,140 288,92 320,112 352,72" {...bright} />
      <path d="M86 160v26M152 136v30M220 104v30M288 78v30M352 60v26" {...stroke} />
      <circle cx="352" cy="72" r="4.5" {...bright} />
    </>
  ),
  Unternehmertum: (
    <>
      <path
        d="M200 150L110 92M200 150l96-62M200 150L92 206M200 150l112 58M200 150v-92M110 92L92 206M296 88l16 120M110 92l90-34 96 30M92 206l108 30 112-28"
        {...soft}
      />
      <circle cx="200" cy="150" r="13" {...bright} />
      <circle cx="110" cy="92" r="6" {...stroke} />
      <circle cx="296" cy="88" r="6" {...stroke} />
      <circle cx="92" cy="206" r="6" {...stroke} />
      <circle cx="312" cy="208" r="6" {...stroke} />
      <circle cx="200" cy="58" r="5" {...stroke} />
      <circle cx="200" cy="236" r="5" {...stroke} />
    </>
  ),
  'Persönliche Entwicklung': (
    <>
      <circle cx="200" cy="150" r="96" {...soft} />
      <circle cx="200" cy="150" r="70" {...stroke} />
      <circle cx="200" cy="150" r="3.5" {...bright} />
      <path d="M200 150l34-74-20 60z M200 150l-34 74 20-60z" {...bright} />
      <path d="M200 44v18M200 238v18M94 150h18M288 150h18" {...stroke} />
      <path d="M125 75l10 10M265 215l10 10M275 75l-10 10M135 215l-10 10" {...soft} />
    </>
  ),
};

/**
 * Generierte Strichgrafik als Bildplatzhalter. Wird `image` gesetzt, erscheint
 * stattdessen das echte Foto – der Rahmen bleibt identisch.
 */
export function Art({
  kind,
  image,
  alt = '',
  className = '',
}: {
  kind: ArtKind;
  image?: string;
  alt?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden bg-coal ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(80% 70% at 70% 20%, rgba(198,161,91,0.16), transparent 70%), linear-gradient(160deg, #161616, #0b0b0b)',
      }}
    >
      {image ? (
        <img src={image} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <motion.svg
          viewBox="0 0 400 300"
          role="img"
          aria-label={`Illustration: ${kind}`}
          className="art-draw h-full w-full transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.06]"
          preserveAspectRatio="xMidYMid slice"
          initial={{ opacity: 0, scale: 1.08 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {arts[kind]}
        </motion.svg>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
    </div>
  );
}

export function WhatsAppIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.4-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24Zm-3.5 3.9c-.17 0-.44.06-.67.31-.23.26-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.16-.48-.29-.25-.12-1.47-.73-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.15.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43-.14 0-.31-.01-.47-.01Z" />
    </svg>
  );
}
