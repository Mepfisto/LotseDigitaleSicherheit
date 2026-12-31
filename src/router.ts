import type { Ansicht } from './ui.ts';
import type { Kontakt } from './krypto.ts';
import { karte } from './views/karte.ts';
import { updates } from './views/updates.ts';
import { passwoerter } from './views/passwoerter.ts';
import { mail } from './views/mail.ts';
import { anruf } from './views/anruf.ts';
import { extra } from './views/extra.ts';
import { monatscheck } from './views/monatscheck.ts';
import { notfall } from './views/notfall.ts';
import { gemeinsam } from './views/gemeinsam.ts';
import { notfallblatt, vertrauensperson } from './views/vorsorge.ts';
import { datenschutz, impressum, installieren, versprechen } from './views/seiten.ts';

export const SEITEN: Record<string, (k: Kontakt | null) => Ansicht> = {
  '': () => karte(),
  updates: () => updates(),
  passwoerter: () => passwoerter(),
  mail: () => mail(),
  anruf: () => anruf(),
  extra: () => extra(),
  monatscheck: () => monatscheck(),
  notfall: () => notfall(),
  gemeinsam: () => gemeinsam(),
  notfallblatt: () => notfallblatt(),
  vertrauensperson: () => vertrauensperson(),
  versprechen: () => versprechen(),
  installieren: () => installieren(),
  impressum: (k) => impressum(k),
  datenschutz: (k) => datenschutz(k),
};

/** Unbekannte Adressen führen zur Karte. */
export function seite(hash: string): string {
  const name = hash.replace(/^#\/?/, '');
  return Object.hasOwn(SEITEN, name) ? name : '';
}
