# Tolunay Talas – Private Wealth & Entrepreneurship

Personal-Brand-Website als filmischer Kameraflug: Die Scrollposition steuert eine Kamera,
die durch neun 3D-Stationen fliegt (Armillarsphäre, Tor-Korridor, Goldbarren, Skyline,
Stufen, Netzwerk, Seiten, Horizont). Darüber liegen die Inhalte als HTML.

**Stack:** React 18 · TypeScript · Vite · Tailwind CSS · three.js / React Three Fiber ·
Framer Motion · Lenis (Smooth Scrolling) · Lucide Icons · React Router

## Starten

```bash
npm install
npm run dev        # Entwicklung auf http://localhost:5173
npm run build      # Produktions-Build nach dist/
npm run preview    # Build lokal ansehen
```

## Vor dem Livegang ausfüllen

Alle Stammdaten stehen in **`src/config/site.ts`**. Dort sind Platzhalter markiert:

| Angabe | Feld | Stand |
| --- | --- | --- |
| E-Mail-Adresse | `contact.email` | Platzhalter |
| Telefon / WhatsApp | `contact.phoneDisplay`, `contact.whatsappNumber` | Platzhalter |
| Calendly-Link | `contact.calendlyUrl` | leer, es erscheint eine Hinweiskarte |
| Porträtfoto | `portrait` (Datei nach `public/images/` legen) | leer, offener Rahmen |
| Formular-Endpunkt | `.env` → `VITE_FORM_ENDPOINT` | leer, Demo-Modus ohne Versand |
| Domain | `.env` → `VITE_SITE_URL` | leer |

Außerdem: `src/pages/Legal.tsx` (Impressum und Datenschutz) enthält gold markierte
Platzhalter und muss vervollständigt und rechtlich geprüft werden.

## Inhalte pflegen

- **Magazin:** Ein Artikel ist eine Markdown-Datei in `src/content/insights/` mit
  `title`, `excerpt`, `category` und `date` im Kopf. Die Seiten lesen ausschließlich über
  `src/lib/cms.ts`; für ein Headless-CMS werden dort nur `getArticles` und `getArticle`
  ersetzt.
- **Über mich:** `src/components/sections/About.tsx`. Enthält nur die bestätigten
  Stationen. Bitte keine Zahlen, Erfolge oder Zertifikate ergänzen, die nicht belegt sind.
- **Sachwerte:** `src/components/sections/Investment.tsx`. Pro Bereich kann über `image`
  ein echtes Foto gesetzt werden, bis dahin erscheint eine Strichgrafik.

## Kontaktformular und CRM

`src/lib/leads.ts` sendet jede Anfrage als JSON per POST an `VITE_FORM_ENDPOINT`
(Webhook von HubSpot, Pipedrive, Zapier, Make oder ein eigener Server). Felder:
`firstName`, `lastName`, `email`, `phone`, `interest`, `message`, `consent`,
`consentTimestamp`, `source`, `page`. Ohne Endpunkt läuft das Formular im Demo-Modus
und weist in der Erfolgsmeldung darauf hin, dass nichts übermittelt wurde.

## 3D-Szene

- `src/three/Scene.tsx`: alle Stationen und der Kameraflug (`KEYS` = Kamerapositionen).
- `src/lib/scroll.ts`: berechnet aus den Abschnitten mit `data-chapter` das aktuelle
  Kapitel. Reihenfolge der Abschnitte = Reihenfolge der Stationen.
- Ohne WebGL oder bei „Bewegung reduzieren“ erscheint ein statischer Hintergrund,
  alle Inhalte bleiben nutzbar.

## Deployment

Statischer Build. Für saubere URLs muss der Server alle Pfade auf `index.html`
umleiten; `public/_redirects` (Netlify) und `vercel.json` sind vorbereitet.

## Rechtlicher Rahmen

Die Texte enthalten keine Renditezusagen, Sicherheitsversprechen oder steuerlichen
Aussagen. Der Risikohinweis steht im Fußbereich und unter jedem Artikel. Schriftarten
werden lokal ausgeliefert, es gibt kein Tracking; externe Inhalte (Calendly) laden erst
nach Zustimmung.
