// Läuft vor jedem Build: erzeugt die Kalenderdateien und public/zugang.json.
// In der GitHub Action müssen alle Angaben als Secrets vorliegen, sonst bricht der Build ab.
// Es werden nie Werte ausgegeben, nur die Namen fehlender Variablen.
import { mkdir, writeFile } from 'node:fs/promises';
import { ics, kalenderDatei, TAGE } from '../src/kalender.ts';
import { verschluesseln, type Kontakt, type ZugangsDatei } from '../src/krypto.ts';

const ziel = new URL('../public/', import.meta.url);
const env = process.env;

async function zugangsDatei(): Promise<ZugangsDatei> {
  const namen = ['IMPRESSUM_NAME', 'IMPRESSUM_ANSCHRIFT', 'IMPRESSUM_EMAIL'];
  const offen = env.ZUGANG_OFFEN === 'true';
  if (!offen) namen.push('SITE_PASSWORD');
  const fehlt = namen.filter((n) => !env[n]?.trim());

  if (fehlt.length === namen.length && !env.CI) {
    console.log('Lokaler Build: ohne Zugangscode, Impressum mit Platzhaltern. Nicht veröffentlichen.');
    return { modus: 'lokal' };
  }
  if (fehlt.length) throw new Error(`Abbruch, es fehlen: ${fehlt.join(', ')}`);

  const kontakt: Kontakt = {
    name: env.IMPRESSUM_NAME!.trim(),
    anschrift: env.IMPRESSUM_ANSCHRIFT!.trim(),
    email: env.IMPRESSUM_EMAIL!.trim(),
  };
  return offen ? { modus: 'offen', kontakt } : verschluesseln(kontakt, env.SITE_PASSWORD!.trim());
}

try {
  const datei = await zugangsDatei();
  await mkdir(new URL('kalender/', ziel), { recursive: true });
  await writeFile(new URL('zugang.json', ziel), JSON.stringify(datei));
  const heute = new Date();
  for (const tag of TAGE) await writeFile(new URL(kalenderDatei(tag), ziel), ics(tag, heute));
  console.log(`Zugang: ${datei.modus}. Kalenderdateien: ${TAGE.length}.`);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
