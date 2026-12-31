// Ver- und Entschlüsselung der Kontaktdaten. Läuft im Build (Node) und im Browser mit demselben Code.
// AES-256-GCM, Schlüssel per PBKDF2-HMAC-SHA256 mit 600.000 Runden aus dem Zugangscode.

export interface Kontakt {
  name: string;
  anschrift: string;
  email: string;
}

export type ZugangsDatei =
  | { modus: 'gesperrt'; iv: string; daten: string }
  | { modus: 'offen'; kontakt: Kontakt }
  | { modus: 'lokal' };

export const RUNDEN = 600_000;
export const MIN_CODE_LAENGE = 12;

// Fester, öffentlicher Salt: So bleibt ein gemerktes Gerät nach einer neuen Veröffentlichung offen
// und wird erst durch einen neuen Code wieder gesperrt. Der IV ist bei jedem Build neu.
const SALT = 'lotse-digitale-sicherheit/zugang/v1/7c1f5be2a94d4c0e';
const ZUSATZ = new TextEncoder().encode('lotse-zugang-v1');

const nachB64 = (b: Uint8Array): string => btoa(String.fromCharCode(...b));
const ausB64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function schluesselAus(code: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(SALT), iterations: RUNDEN },
    material,
    { name: 'AES-GCM', length: 256 },
    false, // nicht auslesbar
    ['encrypt', 'decrypt'],
  );
}

export async function verschluesseln(kontakt: Kontakt, code: string): Promise<ZugangsDatei> {
  if (code.length < MIN_CODE_LAENGE) throw new Error(`Der Zugangscode braucht mindestens ${MIN_CODE_LAENGE} Zeichen.`);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const klartext = new TextEncoder().encode(JSON.stringify(kontakt));
  const key = await schluesselAus(code);
  const daten = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: ZUSATZ }, key, klartext);
  return { modus: 'gesperrt', iv: nachB64(iv), daten: nachB64(new Uint8Array(daten)) };
}

/** Wirft bei falschem Schlüssel, weil AES-GCM die Echtheit prüft. */
export async function entschluesseln(datei: { iv: string; daten: string }, key: CryptoKey): Promise<Kontakt> {
  const klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ausB64(datei.iv), additionalData: ZUSATZ }, key, ausB64(datei.daten));
  return JSON.parse(new TextDecoder().decode(klar)) as Kontakt;
}
