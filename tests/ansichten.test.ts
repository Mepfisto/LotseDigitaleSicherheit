import { beforeEach, describe, expect, it } from 'vitest';
import { einhaengen } from '../src/ui.ts';
import { SEITEN } from '../src/router.ts';
import { aendern, GERAETE, lesen, MANAGER, monat, neuLaden } from '../src/store.ts';
import { ANRUFE } from '../src/views/anruf.ts';
import { leiste, stimme, vorleseText } from '../src/leiste.ts';
import { monatscheck } from '../src/views/monatscheck.ts';
import { MAILS, stellenVon } from '../src/content/mails.ts';
import { einrichtung, M, passtNicht } from '../src/content/manager.ts';

let root: HTMLElement;
const gesehen: string[] = [];

window.scrollTo = () => {};
globalThis.CSS ??= {} as typeof CSS;
CSS.escape ??= (s: string) => s.replace(/["\\]/g, '\\$&');

const oeffne = (name: string): void => einhaengen(root, SEITEN[name]!(null));
const ruhe = (): Promise<void> => new Promise((r) => setTimeout(r));

/** Prüft jeden gezeigten Zustand. */
function pruefe(): void {
  const h = root.innerHTML;
  gesehen.push(h);
  expect(h).not.toMatch(/undefined|\[object|NaN/);
  expect(h, 'Inline-Style verstößt gegen die CSP').not.toMatch(/ style=/);
  expect(root.querySelectorAll('h1').length).toBeGreaterThan(0);
  expect([...root.querySelectorAll('input')].every((i) => i.type === 'checkbox'), 'kein Textfeld in der App').toBe(true);
  expect(root.querySelector('textarea, select, iframe, img, [contenteditable]')).toBeNull();
  for (const a of root.querySelectorAll<HTMLAnchorElement>('a')) {
    const ziel = a.getAttribute('href')!;
    if (ziel.startsWith('#/')) expect(Object.keys(SEITEN)).toContain(ziel.slice(2));
    else if (ziel.startsWith('https:')) expect(a.rel).toContain('noopener');
    else expect(ziel).toMatch(/^tel:|kalender\/lotse-\d+\.ics$/);
  }
  const ids = [...root.querySelectorAll<HTMLElement>('[data-a]')].map((e) => e.dataset.a);
  expect(new Set(ids).size, 'doppelte Aktion').toBe(ids.length);
}

async function tippe(a: string): Promise<void> {
  const el = root.querySelector<HTMLElement>(`[data-a="${a}"]`);
  expect(el, `Knopf ${a}`).not.toBeNull();
  el!.click();
  await ruhe();
  pruefe();
}

beforeEach(() => {
  localStorage.clear();
  neuLaden();
  document.body.innerHTML = '<div id="app"></div><div id="ansage"></div>';
  root = document.getElementById('app')!;
});

it('zeigt jede Seite fehlerfrei', () => {
  for (const n of Object.keys(SEITEN)) {
    oeffne(n);
    pruefe();
  }
});

describe('Etappen bis zum Leuchtfeuer', () => {
  it('Updates auf allen Geräten', async () => {
    for (const s of ['windows', 'mac', 'iphone', 'android', 'linux']) {
      oeffne('updates');
      await tippe(`sys:${s}`);
      await tippe('hilfe');
      await tippe('schritte');
      expect(lesen().etappen.length).toBe(s === 'windows' ? 0 : 1);
      await tippe('fertig');
      expect(lesen().etappen).toEqual(['updates']);
    }
  });

  it('Mail, durch Finden und durch Tipps', async () => {
    oeffne('mail');
    expect(MAILS.filter((m) => m.betreff)).toHaveLength(5);
    expect(MAILS.filter((m) => m.betreff && m.echt)).toHaveLength(2);
    expect(MAILS.filter((m) => !m.betreff).map((m) => !!m.echt)).toEqual([false, true]);
    for (const [n, m] of MAILS.entries()) {
      expect(root.textContent).toContain(n < 5 ? `Mail ${n + 1} von 5` : `Nachricht ${n - 4} von 2`);
      expect(root.querySelector('.stelle'), 'verrät vor dem Urteil nichts').toBeNull();
      await tippe(m.echt ? 'urteil:betrug' : 'urteil:echt'); // immer das falsche Urteil
      expect(root.querySelector('h1')!.textContent).toBe(m.echt ? `Diese ${m.betreff ? 'Mail' : 'Nachricht'} ist echt` : 'Vorsicht, das ist Betrug');
      if (m.echt) {
        expect(lesen().etappen).toEqual([]);
        await tippe('weiter');
        continue;
      }
      const zahl = stellenVon(m).length;
      await tippe(`finden:${zahl - 1}`);
      expect(root.querySelector('.tipp')!.textContent).toContain(stellenVon(m).at(-1)!.warum);
      for (let i = 1; i < zahl; i++) await tippe('weiter');
      expect(root.querySelectorAll('.stelle[aria-pressed=false]')).toHaveLength(0);
      expect(lesen().etappen).toEqual([]);
      await tippe('weiter');
    }
    expect(lesen().etappen).toEqual(['mail']);
  });

  it('Anrufe: richtig ist immer wortlos', async () => {
    expect(ANRUFE).toHaveLength(3);
    for (const a of ANRUFE) {
      const richtig = a.antworten.filter((x) => x[1]);
      expect(richtig).toHaveLength(1);
      expect(richtig[0]![0]).toMatch(/^Nichts sagen/);
      for (const [t, ok] of a.antworten) if (!ok) expect(t).toMatch(/^„/);
    }
    oeffne('anruf');
    for (let i = 0; i < 3; i++) {
      expect(lesen().etappen).toEqual([]);
      await tippe(`antwort:${i % 2}`);
      await tippe('weiter');
    }
    expect(lesen().etappen).toEqual(['anruf']);
  });

  it('Extra-Schutz', async () => {
    oeffne('extra');
    const text = root.textContent!;
    expect(text).toContain('2-Faktor-Authentifizierung');
    expect(text.indexOf('Passkey')).toBeLessThan(text.indexOf('Authenticator-App'));
    expect(text.indexOf('Authenticator-App')).toBeLessThan(text.indexOf('per SMS'));
    for (const i of [0, 1, 2]) await tippe(`haken:${i}`);
    expect(lesen().etappen).toEqual(['extra']);
  });
});

describe('Passwörter', () => {
  it.each(MANAGER)('führt mit %s durch alle acht Schritte', async (m) => {
    oeffne('passwoerter');
    expect(root.querySelector<HTMLButtonElement>('[data-a=weiter]')!.disabled).toBe(true);
    for (const g of GERAETE.filter((x) => m !== 'apple' || !['android', 'linux'].includes(x))) await tippe(`geraet:${g}`);
    await tippe('weiter');
    await tippe('wunsch:gratis');
    await tippe('wunsch:pruefung');
    await tippe('weiter');
    await tippe('alle');
    await tippe(`manager:${m}`);
    expect(root.querySelector('h1')!.textContent).toContain(M[m].name);
    await tippe('weiter');
    await tippe('weiter');
    await tippe('verdecken');
    expect(root.querySelector('.szene')!.textContent).not.toContain('Giraffe');
    await tippe('weiter');
    await tippe('weiterraum');
    await tippe('weiter');
    // Einrichtung: gesperrt, bis jedes Gerät abgehakt ist
    expect(lesen().pw.schritt).toBe(5);
    await tippe(`haken:k-${m}`);
    for (const g of lesen().pw.geraete) {
      await tippe(`ansehen:${g}`);
      await tippe('weiter');
      expect(lesen().pw.schritt).toBe(5);
      expect(root.querySelectorAll('.fehlt')).toHaveLength(einrichtung(m, g).length);
      for (let i = 0; i < einrichtung(m, g).length; i++) await tippe(`haken:e-${m}-${g}-${i}`);
    }
    await tippe('weiter');
    for (const q of ['apple', 'firefox', 'edge', 'lastpass', 'papier', 'chrome']) await tippe(`quelle:${q}`);
    for (const el of [...root.querySelectorAll<HTMLElement>('input[data-a]')].map((e) => e.dataset.a!)) await tippe(el);
    await tippe('weiter');
    await tippe('weiter');
    await tippe('weiter');
    expect(lesen().etappen).toEqual(['passwoerter']);
  });

  it('hebt fehlende Kästchen hervor, auch bei einem anderen Gerät', async () => {
    aendern((d) => void Object.assign(d.pw, { schritt: 5, manager: 'proton', geraete: ['iphone', 'windows'], haken: [] }));
    oeffne('passwoerter');
    expect(root.querySelector('.fehlt')).toBeNull();
    await tippe('weiter');
    expect(root.querySelectorAll('.fehlt')).toHaveLength(1 + einrichtung('proton', 'iphone').length);
    expect((document.activeElement as HTMLElement).dataset.a).toBe('haken:k-proton');
    await tippe('haken:k-proton');
    expect(root.querySelector('.fehlt')).toBeNull(); // Hervorhebung endet mit dem nächsten Tippen
    for (let i = 0; i < einrichtung('proton', 'iphone').length; i++) await tippe(`haken:e-proton-iphone-${i}`);
    await tippe('weiter');
    expect(root.querySelector('[data-a="ansehen:windows"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelectorAll('.fehlt')).toHaveLength(einrichtung('proton', 'windows').length);
  });

  it('setzt nach einer Pause an derselben Stelle fort', async () => {
    oeffne('passwoerter');
    await tippe('geraet:windows');
    await tippe('weiter');
    await tippe('weiter');
    neuLaden();
    oeffne('passwoerter');
    expect(root.textContent).toContain('Schritt 3 von 8');
    oeffne('');
    aendern((d) => void d.etappen.push('updates'));
    oeffne('');
    expect(root.textContent).toContain('Weiter bei Schritt 3');
  });

  it('lässt unpassende Manager nicht wählen', async () => {
    expect(passtNicht('apple', ['windows'])).toBe('Braucht ein Gerät von Apple');
    oeffne('passwoerter');
    await tippe('geraet:android');
    await tippe('weiter');
    await tippe('weiter');
    await tippe('alle');
    expect(root.querySelector('[data-a="manager:apple"]')).toBeNull();
    expect(root.textContent).toContain('Läuft nicht auf Android');
  });
});

it('Monats-Check zündet nur den laufenden Monat an und bietet den Termin', async () => {
  oeffne('monatscheck');
  for (const i of [0, 1, 2, 3]) await tippe(`check:${i}`);
  expect(Object.keys(lesen().checks)).toEqual([monat(new Date())]);
  expect(root.querySelectorAll('.jahr .an')).toHaveLength(1);
  await tippe('tag:10');
  expect(root.querySelector('a[href$="lotse-10.ics"]')).not.toBeNull();
});

it('löscht den Fortschritt erst nach Rückfrage', async () => {
  aendern((d) => void d.etappen.push('mail'));
  oeffne('versprechen');
  await tippe('frage');
  await tippe('nein');
  expect(lesen().etappen).toEqual(['mail']);
  await tippe('frage');
  await tippe('ja');
  expect(lesen().etappen).toEqual([]);
});

it('fragt nur im Januar nach Umschlag und Notfallblatt', async () => {
  einhaengen(root, monatscheck(() => new Date(2027, 0, 5)));
  for (const i of [0, 1, 2, 3]) await tippe(`check:${i}`);
  expect(root.querySelectorAll('.jahr .an')).toHaveLength(0);
  await tippe('check:4');
  expect(root.querySelectorAll('.jahr .an')).toHaveLength(1);
  einhaengen(root, monatscheck(() => new Date(2027, 1, 5)));
  expect(root.querySelector('[data-a="check:4"]')).toBeNull();
});

it('stellt die Schrift in drei Stufen und merkt sie sich', () => {
  const b = [...leiste(root).querySelectorAll('button')].at(-1)!;
  b.click();
  b.click();
  neuLaden();
  expect(lesen().schrift).toBe(2);
  expect(document.documentElement.dataset.schrift).toBe('2');
  b.click();
  expect(lesen().schrift).toBe(0);
});

it('liest nur mit einer deutschen Stimme auf dem Gerät vor', () => {
  const v = (lang: string, localService: boolean, isDefault = false) => ({ lang, localService, default: isDefault }) as SpeechSynthesisVoice;
  expect(stimme([v('de-DE', false), v('en-US', true, true)])).toBeUndefined();
  expect(stimme([v('de-AT', true), v('de-DE', true)])!.lang).toBe('de-DE');
  oeffne('notfall');
  const texte = vorleseText(root);
  expect(texte[0]).toBe('Durchatmen. Das lässt sich regeln.');
  expect(texte).toContain('Ich habe auf einen Link getippt');
  oeffne('');
  expect(vorleseText(root).join(' ')).not.toContain('Impressum');
});

it('druckt das Notfallblatt, ohne nach Geheimnissen zu fragen', async () => {
  let gedruckt = 0;
  window.print = () => void gedruckt++;
  oeffne('notfallblatt');
  expect(root.querySelector('.blatt')!.textContent).toContain('Hier nie Passwörter');
  await tippe('drucken');
  expect(gedruckt).toBe(1);
});

it.each(MANAGER)('Vertrauensperson passt zu %s', (m) => {
  aendern((d) => void (d.pw.manager = m));
  oeffne('vertrauensperson');
  pruefe();
  expect(root.textContent).toContain('versiegelte Umschlag');
  if (m !== 'lastpass') expect(root.textContent).toContain(`Zusätzlich bei ${M[m].name}`);
});

it('Notfall zeigt alle Fälle', async () => {
  oeffne('notfall');
  for (const i of [0, 1, 2, 3]) {
    await tippe(`fall:${i}`);
    await tippe('zurueck');
  }
  expect(gesehen.length).toBeGreaterThan(100);
});
