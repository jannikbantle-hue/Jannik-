import type { ReactNode } from 'react';
import { SubPage } from '../components/layout/Page';
import { site } from '../config/site';
import { useSeo } from '../lib/hooks';

/** Sichtbar markierter Platzhalter – muss vor dem Livegang ersetzt werden. */
function P({ children }: { children: ReactNode }) {
  return (
    <span className="border-b border-dashed border-gold/70 text-gold-light">[{children}]</span>
  );
}

function Draft() {
  return (
    <p className="mb-12 border border-gold/40 bg-gold/[0.06] px-5 py-4 text-[0.88rem] leading-relaxed text-gold-light">
      Vorbereiteter Bereich: Die gold markierten Angaben sind Platzhalter. Dieser Text ist eine
      Vorlage und muss vor der Veröffentlichung vervollständigt und rechtlich geprüft werden.
    </p>
  );
}

export function Impressum() {
  useSeo({ title: 'Impressum', description: `Impressum der Website von ${site.name}.` });
  return (
    <SubPage narrow eyebrow="Rechtliches" title={['Impressum']}>
      <Draft />
      <div className="prose-lux">
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          {site.name}
          <br />
          <P>Unternehmensbezeichnung / Rechtsform</P>
          <br />
          <P>Straße und Hausnummer</P>
          <br />
          <P>PLZ und Ort</P>
        </p>

        <h2>Kontakt</h2>
        <p>
          Telefon: <P>{site.contact.phoneDisplay}</P>
          <br />
          E-Mail: <P>{site.contact.email}</P>
        </p>

        <h2>Umsatzsteuer-ID</h2>
        <p>
          Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:{' '}
          <P>USt-IdNr., falls vorhanden</P>
        </p>

        <h2>Berufsrechtliche Angaben und Erlaubnisse</h2>
        <p>
          <P>
            Angaben zu gewerberechtlichen Erlaubnissen, zuständiger Aufsichtsbehörde und
            Registereinträgen, soweit für die ausgeübte Tätigkeit erforderlich
          </P>
        </p>

        <h2>Redaktionell verantwortlich</h2>
        <p>
          {site.name}, <P>Anschrift wie oben</P>
        </p>

        <h2>Verbraucherstreitbeilegung</h2>
        <p>
          <P>
            Angabe, ob eine Bereitschaft oder Verpflichtung zur Teilnahme an
            Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle besteht
          </P>
        </p>

        <h2>Haftung für Inhalte</h2>
        <p>
          Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Sie dienen der allgemeinen
          Information und stellen keine Anlage-, Rechts- oder Steuerberatung dar. Für die
          Richtigkeit, Vollständigkeit und Aktualität der Inhalte wird keine Gewähr übernommen.
        </p>
      </div>
    </SubPage>
  );
}

export function Datenschutz() {
  useSeo({
    title: 'Datenschutz',
    description: `Datenschutzerklärung der Website von ${site.name}.`,
  });
  return (
    <SubPage narrow eyebrow="Rechtliches" title={['Datenschutz-', 'erklärung']}>
      <Draft />
      <div className="prose-lux">
        <h2>1. Verantwortlicher</h2>
        <p>
          {site.name}, <P>Anschrift</P>, E-Mail: <P>{site.contact.email}</P>
        </p>

        <h2>2. Hosting</h2>
        <p>
          Diese Website wird bei <P>Name und Anschrift des Hosting-Anbieters</P> gehostet. Beim
          Aufruf der Website verarbeitet der Anbieter technisch erforderliche Daten wie IP-Adresse,
          Zeitpunkt des Abrufs und Browsertyp in Server-Logdateien. Rechtsgrundlage ist Art. 6
          Abs. 1 lit. f DSGVO.
        </p>

        <h2>3. Kontaktformular</h2>
        <p>
          Wenn Sie das Kontaktformular nutzen, verarbeiten wir die von Ihnen angegebenen Daten
          (Vorname, Nachname, E-Mail-Adresse, optional Telefonnummer, Interessengebiet und
          Nachricht), um Ihre Anfrage zu bearbeiten. Rechtsgrundlage ist Ihre Einwilligung nach
          Art. 6 Abs. 1 lit. a DSGVO, die Sie jederzeit widerrufen können. Die Daten werden an{' '}
          <P>eingesetztes CRM- oder Formular-System</P> übermittelt und gelöscht, sobald sie für
          die Bearbeitung nicht mehr erforderlich sind.
        </p>

        <h2>4. Kontakt über WhatsApp und E-Mail</h2>
        <p>
          Bei einer Kontaktaufnahme über WhatsApp oder per E-Mail werden Ihre Angaben zur
          Bearbeitung der Anfrage verarbeitet. WhatsApp ist ein Dienst der WhatsApp Ireland
          Limited; dabei können Daten in Länder außerhalb der EU übertragen werden.{' '}
          <P>Angaben zur konkreten Nutzung von WhatsApp Business ergänzen</P>
        </p>

        <h2>5. Terminbuchung</h2>
        <p>
          Für die Online-Terminbuchung kann der Dienst Calendly eingebunden werden. Die Inhalte
          werden erst geladen, nachdem Sie dem ausdrücklich zugestimmt haben (Art. 6 Abs. 1 lit. a
          DSGVO). <P>Angaben zum Anbieter und zur Auftragsverarbeitung ergänzen</P>
        </p>

        <h2>6. Lokale Speicherung und Cookies</h2>
        <p>
          Diese Website setzt keine Analyse- oder Marketing-Cookies ein. Ihre Auswahl im
          Cookie-Hinweis wird im lokalen Speicher Ihres Browsers abgelegt, damit der Hinweis nicht
          bei jedem Besuch erneut erscheint. Sie können Ihre Auswahl jederzeit über
          „Cookie-Einstellungen“ im Fußbereich ändern.
        </p>

        <h2>7. Schriftarten</h2>
        <p>
          Die verwendeten Schriftarten werden lokal von dieser Website ausgeliefert. Es findet
          keine Verbindung zu Servern Dritter statt.
        </p>

        <h2>8. Ihre Rechte</h2>
        <ul>
          <li>Auskunft über die zu Ihrer Person gespeicherten Daten (Art. 15 DSGVO)</li>
          <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
          <li>Löschung und Einschränkung der Verarbeitung (Art. 17 und 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          <li>Widerruf erteilter Einwilligungen und Widerspruch (Art. 7 und 21 DSGVO)</li>
          <li>Beschwerde bei einer Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO)</li>
        </ul>
      </div>
    </SubPage>
  );
}
