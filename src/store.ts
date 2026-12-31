// Einziger Zugriff auf localStorage. Alles Gelesene wird geprüft; ohne Speicher läuft die App weiter,
// merkt sich dann aber nur bis zum Schließen etwas.
import { TAGE, type Tag } from './kalender.ts';

export const ETAPPEN = ['updates', 'passwoerter', 'mail', 'anruf', 'extra'] as const;
export type Etappe = (typeof ETAPPEN)[number];

export const GERAETE = ['iphone', 'mac', 'windows', 'android', 'linux'] as const;
export type Geraet = (typeof GERAETE)[number];
export const WUENSCHE = ['gratis', 'einfach', 'europa', 'offen', 'pruefung', 'unabhaengig', 'geprueft'] as const;
export type Wunsch = (typeof WUENSCHE)[number];
export const MANAGER = ['proton', 'bitwarden', 'onepassword', 'apple', 'google', 'lastpass'] as const;
export type ManagerId = (typeof MANAGER)[number];

/** Fortschritt in der Passwort-Etappe. Enthält nie ein Passwort. */
export interface PwStand {
  schritt: number;
  geraete: Geraet[];
  wuensche: Wunsch[];
  manager: ManagerId | null;
  haken: string[];
}

export interface Daten {
  v: 1;
  etappen: Etappe[];
  extra: number[];
  checks: Record<string, number[]>;
  erinnerung: Tag | null;
  hinweisZu: boolean;
  schrift: Schrift;
  pw: PwStand;
}

const SCHLUESSEL = 'lotse-v1';
export const SCHRIFTEN = [0, 1, 2] as const;
export type Schrift = (typeof SCHRIFTEN)[number];
/** Punkte im Monats-Check. Im Januar kommt der jährliche Blick auf Umschlag und Notfallblatt dazu. */
export const checkPunkte = (m: string): number[] => (m.endsWith('-01') ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]);
export const PW_SCHRITTE = 8;

export const leer = (): Daten => ({
  v: 1,
  etappen: [],
  extra: [],
  checks: {},
  erinnerung: null,
  hinweisZu: false,
  schrift: 0,
  pw: { schritt: 1, geraete: [], wuensche: [], manager: null, haken: [] },
});

const objekt = (x: unknown): Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : {};

function auswahl<T>(x: unknown, erlaubt: readonly T[]): T[] {
  return Array.isArray(x) ? erlaubt.filter((e) => x.includes(e)) : [];
}

export function pruefen(roh: unknown): Daten {
  const d = leer();
  const r = objekt(roh);
  if (r.v !== 1) return d;
  d.etappen = auswahl(r.etappen, ETAPPEN);
  d.extra = auswahl(r.extra, [0, 1, 2]);
  d.hinweisZu = r.hinweisZu === true;
  d.schrift = SCHRIFTEN.find((n) => n === r.schrift) ?? 0;
  d.erinnerung = TAGE.find((t) => t === r.erinnerung) ?? null;
  for (const [monat, haken] of Object.entries(objekt(r.checks))) {
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(monat)) d.checks[monat] = auswahl(haken, checkPunkte(monat));
  }
  const p = objekt(r.pw);
  d.pw.geraete = auswahl(p.geraete, GERAETE);
  d.pw.wuensche = auswahl(p.wuensche, WUENSCHE);
  d.pw.manager = MANAGER.find((m) => m === p.manager) ?? null;
  d.pw.haken = Array.isArray(p.haken) ? p.haken.filter((h): h is string => typeof h === 'string' && h.length < 40).slice(0, 200) : [];
  const s = p.schritt;
  if (typeof s === 'number' && Number.isInteger(s) && s >= 1 && s <= PW_SCHRITTE) d.pw.schritt = s;
  // Ohne Geräte oder Manager sind spätere Schritte nicht darstellbar
  if (!d.pw.geraete.length) d.pw.schritt = 1;
  else if (!d.pw.manager) d.pw.schritt = Math.min(d.pw.schritt, 3);
  return d;
}

let daten: Daten | null = null;

export function lesen(): Daten {
  if (daten) return daten;
  try {
    daten = pruefen(JSON.parse(localStorage.getItem(SCHLUESSEL) ?? 'null'));
  } catch {
    daten = leer();
  }
  return daten;
}

export function aendern(f: (d: Daten) => void): void {
  const d = lesen();
  f(d);
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(d));
  } catch {
    // Speicher gesperrt oder voll: Stand gilt bis zum Schließen
  }
}

export function loeschen(): void {
  daten = leer();
  try {
    localStorage.removeItem(SCHLUESSEL);
  } catch {
    // siehe oben
  }
}

/** Nur für Tests und wenn ein anderer Tab geschrieben hat. */
export const neuLaden = (): void => {
  daten = null;
};

export function anzuenden(e: Etappe): void {
  aendern((d) => {
    if (!d.etappen.includes(e)) d.etappen.push(e);
  });
}

export const umschalten = <T>(liste: T[], x: T): T[] => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

export const monat = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const checkFertig = (d: Daten, m: string): boolean => (d.checks[m]?.length ?? 0) === checkPunkte(m).length;
