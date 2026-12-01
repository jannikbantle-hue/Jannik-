import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Check, Mail } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { interests, mailHref, site, whatsappHref, type Interest } from '../../config/site';
import { useConsent } from '../../lib/consent';
import { useInterestPreset } from '../../lib/hooks';
import { submitLead, type Lead } from '../../lib/leads';
import { WhatsAppIcon } from '../ui/Art';
import { Button } from '../ui/Button';
import { Eyebrow, Headline, Reveal } from '../ui/Reveal';

type Fields = 'firstName' | 'lastName' | 'email' | 'phone' | 'interest' | 'message' | 'consent';
type Errors = Partial<Record<Fields, string>>;

const empty = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  interest: '' as Interest | '',
  message: '',
  consent: false,
  company: '', // Honeypot gegen Spam – bleibt bei echten Besuchern leer
};

function validate(v: typeof empty): Errors {
  const e: Errors = {};
  if (v.firstName.trim().length < 2) e.firstName = 'Bitte geben Sie Ihren Vornamen an.';
  if (v.lastName.trim().length < 2) e.lastName = 'Bitte geben Sie Ihren Nachnamen an.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))
    e.email = 'Bitte geben Sie eine gültige E-Mail-Adresse an.';
  if (v.phone.trim() && !/^[+\d][\d\s()/-]{5,}$/.test(v.phone.trim()))
    e.phone = 'Bitte prüfen Sie die Telefonnummer.';
  if (!v.interest) e.interest = 'Bitte wählen Sie ein Interessengebiet.';
  if (v.message.trim().length < 10) e.message = 'Bitte schreiben Sie mindestens einen kurzen Satz.';
  if (!v.consent) e.consent = 'Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.';
  return e;
}

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="label !text-[0.6rem] text-snow/55">
        {label}
        {optional && <span className="ml-2 normal-case tracking-normal text-snow/35">optional</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-[0.78rem] text-[#e3a495]">
          {error}
        </p>
      )}
    </div>
  );
}

function ContactForm() {
  const location = useLocation();
  const preset = (location.state as { interest?: Interest } | null)?.interest;
  const [values, setValues] = useState({ ...empty, interest: preset ?? empty.interest });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [demo, setDemo] = useState(false);
  const [serverError, setServerError] = useState('');

  useInterestPreset(useCallback((i: Interest) => setValues((v) => ({ ...v, interest: i })), []));

  const set = <K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as Fields]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`lead-${first}`)?.focus();
      return;
    }
    if (values.company) return; // Bot
    setStatus('sending');
    const lead: Lead = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      interest: values.interest,
      message: values.message.trim(),
      consent: true,
      consentTimestamp: new Date().toISOString(),
      source: 'website-kontaktformular',
      page: window.location.href,
    };
    const result = await submitLead(lead);
    if (result.ok) {
      setDemo(result.demo);
      setStatus('done');
    } else {
      setServerError(result.error);
      setStatus('error');
    }
  };

  const aria = (key: Fields) => ({
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `lead-${key}-error` : undefined,
  });

  return (
    <div className="glass relative p-7 md:p-10">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'done' ? (
          <motion.div
            key="done"
            role="status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-[26rem] flex-col items-start justify-center"
          >
            <span className="flex h-14 w-14 items-center justify-center border border-gold text-gold-light">
              <Check className="h-6 w-6" strokeWidth={1.4} aria-hidden="true" />
            </span>
            <h3 className="mt-8 font-serif text-[2.2rem] leading-tight text-snow">
              Vielen Dank, {values.firstName.trim()}.
            </h3>
            <p className="lede mt-4 max-w-md">
              Ihre Anfrage ist eingegangen. Ich melde mich persönlich bei Ihnen, um einen Termin
              für unser Gespräch abzustimmen.
            </p>
            {demo && (
              <p className="mt-6 border border-gold/30 px-4 py-3 text-[0.8rem] leading-relaxed text-gold-light/90">
                Demo-Modus: Es ist noch kein Versand-Endpunkt hinterlegt. Diese Anfrage wurde
                nicht übermittelt.
              </p>
            )}
            <div className="mt-8">
              <Button
                variant="text"
                arrow={false}
                onClick={() => {
                  setValues({ ...empty });
                  setStatus('idle');
                }}
              >
                Weitere Anfrage senden
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-7"
            aria-label="Kontaktformular"
          >
            <div className="grid gap-7 sm:grid-cols-2">
              <Field id="lead-firstName" label="Vorname" error={errors.firstName}>
                <input
                  id="lead-firstName"
                  className="field"
                  autoComplete="given-name"
                  value={values.firstName}
                  onChange={(e) => set('firstName', e.target.value)}
                  {...aria('firstName')}
                />
              </Field>
              <Field id="lead-lastName" label="Nachname" error={errors.lastName}>
                <input
                  id="lead-lastName"
                  className="field"
                  autoComplete="family-name"
                  value={values.lastName}
                  onChange={(e) => set('lastName', e.target.value)}
                  {...aria('lastName')}
                />
              </Field>
            </div>
            <div className="grid gap-7 sm:grid-cols-2">
              <Field id="lead-email" label="E-Mail" error={errors.email}>
                <input
                  id="lead-email"
                  type="email"
                  inputMode="email"
                  className="field"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => set('email', e.target.value)}
                  {...aria('email')}
                />
              </Field>
              <Field id="lead-phone" label="Telefonnummer" optional error={errors.phone}>
                <input
                  id="lead-phone"
                  type="tel"
                  inputMode="tel"
                  className="field"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  {...aria('phone')}
                />
              </Field>
            </div>
            <Field id="lead-interest" label="Interessengebiet" error={errors.interest}>
              <select
                id="lead-interest"
                className="field appearance-none bg-[length:0.7rem] bg-[right_0.2rem_center] bg-no-repeat pr-8"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23C6A15B' stroke-width='1.4'/%3E%3C/svg%3E\")",
                }}
                value={values.interest}
                onChange={(e) => set('interest', e.target.value as Interest | '')}
                {...aria('interest')}
              >
                <option value="" className="bg-coal">
                  Bitte wählen
                </option>
                {interests.map((i) => (
                  <option key={i} value={i} className="bg-coal">
                    {i}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="lead-message" label="Nachricht" error={errors.message}>
              <textarea
                id="lead-message"
                rows={4}
                className="field resize-y"
                value={values.message}
                onChange={(e) => set('message', e.target.value)}
                {...aria('message')}
              />
            </Field>

            {/* Honeypot */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="lead-company">Firma</label>
              <input
                id="lead-company"
                tabIndex={-1}
                autoComplete="off"
                value={values.company}
                onChange={(e) => set('company', e.target.value)}
              />
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-3 text-[0.84rem] leading-relaxed text-snow/70">
                <input
                  id="lead-consent"
                  type="checkbox"
                  className="mt-[0.3rem] h-4 w-4 shrink-0 accent-[#C6A15B]"
                  checked={values.consent}
                  onChange={(e) => set('consent', e.target.checked)}
                  {...aria('consent')}
                />
                <span>
                  Ich willige ein, dass meine Angaben zur Bearbeitung meiner Anfrage verarbeitet
                  werden. Die Einwilligung kann ich jederzeit widerrufen. Weitere Informationen
                  stehen in der{' '}
                  <Link to="/datenschutz" className="text-gold-light underline underline-offset-4">
                    Datenschutzerklärung
                  </Link>
                  .
                </span>
              </label>
              {errors.consent && (
                <p id="lead-consent-error" role="alert" className="mt-2 text-[0.78rem] text-[#e3a495]">
                  {errors.consent}
                </p>
              )}
            </div>

            {status === 'error' && (
              <p role="alert" className="border border-[#d98b7a]/50 px-4 py-3 text-[0.84rem] text-[#e3a495]">
                Die Anfrage konnte nicht gesendet werden. {serverError} Bitte versuchen Sie es
                erneut oder schreiben Sie mir per WhatsApp oder E-Mail.
              </p>
            )}

            <Button type="submit" full disabled={status === 'sending'}>
              {status === 'sending' ? 'Wird gesendet …' : 'Anfrage senden'}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Calendly() {
  const { consent, save } = useConsent();
  const url = site.contact.calendlyUrl;
  return (
    <div className="border border-gold/20 bg-ink/50 p-6">
      <div className="flex items-center gap-3">
        <CalendarDays className="h-5 w-5 text-gold" strokeWidth={1.3} aria-hidden="true" />
        <h3 className="font-serif text-[1.35rem] text-snow">Termin online buchen</h3>
      </div>
      {!url ? (
        <p className="mt-3 text-[0.88rem] leading-relaxed text-snow/60">
          Die Online-Terminbuchung wird in Kürze freigeschaltet. Bis dahin vereinbaren wir Ihren
          Termin über das Formular oder per WhatsApp.
        </p>
      ) : consent?.external ? (
        <iframe
          title="Terminbuchung über Calendly"
          src={url}
          loading="lazy"
          className="mt-4 h-[38rem] w-full border-0 bg-coal"
        />
      ) : (
        <div className="mt-3">
          <p className="text-[0.88rem] leading-relaxed text-snow/60">
            Die Terminbuchung wird von Calendly bereitgestellt. Beim Laden werden Daten an den
            Anbieter übertragen.
          </p>
          <div className="mt-4">
            <Button variant="ghost" arrow={false} onClick={() => save(true)} className="!px-5 !py-3">
              Terminbuchung laden
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Contact() {
  const row =
    'group flex items-center gap-5 border-b border-gold/15 py-5 transition-colors duration-300 hover:border-gold/60';
  return (
    <section id="kontakt" data-chapter className="relative z-10 py-32 md:py-48">
      <div className="scrim-center pointer-events-none absolute inset-0" />
      <div className="shell relative grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <Eyebrow>Kontakt</Eyebrow>
          </Reveal>
          <Headline
            className="display mt-6 text-[clamp(2.5rem,5vw,4.6rem)]"
            lines={[
              'Der erste Schritt',
              <>
                ist ein <em className="font-normal italic text-gold-light">Gespräch.</em>
              </>,
            ]}
          />
          <Reveal delay={0.15}>
            <p className="lede mt-7 max-w-md">
              Unverbindlich und persönlich. Schildern Sie mir kurz Ihr Anliegen, ich melde mich
              bei Ihnen zurück.
            </p>
          </Reveal>

          <Reveal delay={0.22} className="mt-10 border-t border-gold/15">
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className={row}>
              <WhatsAppIcon className="h-6 w-6 shrink-0 text-gold" />
              <span>
                <span className="label !text-[0.58rem] text-snow/50">WhatsApp</span>
                <span className="mt-1 block font-serif text-[1.4rem] leading-tight text-snow transition-colors group-hover:text-gold-light">
                  {site.contact.phoneDisplay}
                </span>
              </span>
            </a>
            <a href={mailHref()} className={row}>
              <Mail className="h-6 w-6 shrink-0 text-gold" strokeWidth={1.3} aria-hidden="true" />
              <span className="min-w-0">
                <span className="label !text-[0.58rem] text-snow/50">E-Mail</span>
                <span className="mt-1 block break-words font-serif text-[1.4rem] leading-tight text-snow transition-colors group-hover:text-gold-light">
                  {site.contact.email}
                </span>
              </span>
            </a>
          </Reveal>

          <Reveal delay={0.3} className="mt-8">
            <Calendly />
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
