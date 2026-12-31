// Monatlicher Termin für den Check. Es wird nichts übertragen: Apple und Outlook bekommen eine fertige
// Datei von dieser Seite, Google einen Link, den der Nutzer selbst bestätigt.

export const TAGE = [1, 10, 20] as const;
export type Tag = (typeof TAGE)[number];

const TITEL = 'Lotse: Monats-Check';
export const APP_ADRESSE = 'https://mepfisto.github.io/LotseDigitaleSicherheit/';
const TEXT = 'Fünf Minuten für Ihre digitale Sicherheit. Öffnen Sie Lotse und wählen Sie den Monats-Check.';

const zwei = (n: number): string => String(n).padStart(2, '0');

/** Nächster Termin um 10 Uhr, frühestens morgen, als JJJJMMTT. */
export function naechsterTermin(tag: Tag, heute: Date): string {
  const d = new Date(heute.getFullYear(), heute.getMonth(), tag);
  if (heute.getDate() >= tag) d.setMonth(d.getMonth() + 1);
  return `${d.getFullYear()}${zwei(d.getMonth() + 1)}${zwei(d.getDate())}`;
}

export const kalenderDatei = (tag: Tag): string => `kalender/lotse-${tag}.ics`;

const maskieren = (s: string): string => s.replace(/([\\,;])/g, '\\$1');

/** Zeilen über 75 Byte müssen nach RFC 5545 umbrochen werden. */
function falten(zeile: string): string {
  const enc = new TextEncoder();
  const teile: string[] = [];
  let teil = '';
  for (const z of zeile) {
    if (enc.encode(teil + z).length > 74) {
      teile.push(teil);
      teil = '';
    }
    teil += z;
  }
  return [...teile, teil].join('\r\n ');
}

export function ics(tag: Tag, heute: Date): string {
  const start = naechsterTermin(tag, heute);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lotse//Monats-Check//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:lotse-monatscheck-${tag}@mepfisto.github.io`,
    `DTSTAMP:${heute.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    // Ohne Zeitzone: gilt überall um 10 Uhr Ortszeit
    `DTSTART:${start}T100000`,
    `DTEND:${start}T101000`,
    `RRULE:FREQ=MONTHLY;BYMONTHDAY=${tag}`,
    `SUMMARY:${maskieren(TITEL)}`,
    `DESCRIPTION:${maskieren(TEXT)}`,
    `URL:${APP_ADRESSE}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${maskieren(TITEL)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(falten)
    .join('\r\n');
}

export function googleLink(tag: Tag, heute: Date): string {
  const start = naechsterTermin(tag, heute);
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: TITEL,
    details: `${TEXT}\n${APP_ADRESSE}`,
    dates: `${start}T100000/${start}T101000`,
    recur: `RRULE:FREQ=MONTHLY;BYMONTHDAY=${tag}`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}
