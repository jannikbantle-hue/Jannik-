import { site, type Interest } from '../config/site';

/** Datensatz einer Anfrage – so wird er an CRM/Webhook übergeben. */
export interface Lead {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  interest: Interest | '';
  message: string;
  consent: boolean;
  consentTimestamp: string;
  source: 'website-kontaktformular';
  page: string;
}

export type LeadResult = { ok: true; demo: boolean } | { ok: false; error: string };

/**
 * Übergibt eine Anfrage an den konfigurierten Endpunkt (VITE_FORM_ENDPOINT).
 * Der Endpunkt erhält den Lead als JSON per POST – passend für gängige
 * CRM-Webhooks (HubSpot, Pipedrive, Zapier/Make) oder einen eigenen Server.
 * Ohne Endpunkt läuft das Formular im Demo-Modus und versendet nichts.
 */
export async function submitLead(lead: Lead): Promise<LeadResult> {
  if (!site.formEndpoint) {
    await new Promise((r) => setTimeout(r, 900));
    return { ok: true, demo: true };
  }
  try {
    const res = await fetch(site.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(lead),
    });
    if (!res.ok) return { ok: false, error: `Der Server antwortete mit Status ${res.status}.` };
    return { ok: true, demo: false };
  } catch {
    return { ok: false, error: 'Die Verbindung zum Server ist fehlgeschlagen.' };
  }
}
