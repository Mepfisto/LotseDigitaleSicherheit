import { beforeEach, describe, expect, it } from 'vitest';
import { einhaengen } from '../src/ui.ts';
import { SEITEN } from '../src/router.ts';
import { aendern, GERAETE, lesen, MANAGER, monat, neuLaden } from '../src/store.ts';
import { ANRUFE } from '../src/views/anruf.ts';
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
    await tippe('finden:c');
    for (let i = 0; i < 3; i++) await tippe('weiter');
    expect(lesen().etappen).toEqual([]);
    await tippe('weiter');
    expect(lesen().etappen).toEqual(['mail']);
  });

  it('Anrufe: richtig ist immer wortlos', async () => {
    for (const a of ANRUFE) {
      const richtig = a.antworten.filter((x) => x[1]);
      expect(richtig).toHaveLength(1);
      expect(richtig[0]![0]).toMatch(/^Nichts sagen/);
      for (const [t, ok] of a.antworten) if (!ok) expect(t).toMatch(/^„/);
    }
    oeffne('anruf');
    for (let i = 0; i < 3; i++) {
      await tippe(`antwort:${i % 2}`);
      await tippe('weiter');
    }
    expect(lesen().etappen).toEqual(['anruf']);
  });

  it('Extra-Schutz', async () => {
    oeffne('extra');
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
      expect(root.querySelector<HTMLButtonElement>('[data-a=weiter]')!.disabled).toBe(true);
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

it('Notfall zeigt alle Fälle', async () => {
  oeffne('notfall');
  for (const i of [0, 1, 2, 3]) {
    await tippe(`fall:${i}`);
    await tippe('zurueck');
  }
  expect(gesehen.length).toBeGreaterThan(100);
});
