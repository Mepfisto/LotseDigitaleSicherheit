// Leiste über jeder Seite: Vorlesen und Schriftgröße.
import { ansage } from './ui.ts';
import { aendern, lesen, SCHRIFTEN } from './store.ts';

const BLOCK = new Set(['H1', 'H2', 'H3', 'P', 'LI', 'DT', 'DD', 'DIV', 'SECTION', 'ARTICLE', 'MAIN', 'UL', 'OL', 'DL', 'BUTTON', 'LABEL', 'SMALL', 'BR', 'FORM']);

/** Sichtbarer Text einer Seite in kurzen Stücken. Kopfzeile, Fußlinks und Schmuck bleiben weg. */
export function vorleseText(wurzel: Element): string[] {
  const stuecke = [''];
  const neu = (): void => void (stuecke.at(-1) && stuecke.push(''));
  const lauf = (n: Node): void => {
    if (n.nodeType === Node.TEXT_NODE) {
      stuecke[stuecke.length - 1] += n.textContent!;
      return;
    }
    if (!(n instanceof Element) || n.matches('svg, .kopf, .fuss, .alarm > a, .versprechen > a, .jahr ol, [aria-hidden="true"]')) return;
    const block = BLOCK.has(n.tagName) || n.matches('.knopf, .station');
    if (block) neu();
    n.childNodes.forEach(lauf);
    if (block) neu();
  };
  lauf(wurzel);
  return stuecke.map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => /[\p{L}\d]/u.test(s));
}

/** Nur Stimmen, die auf dem Gerät selbst sprechen. Andere schicken den Text an einen Anbieter. */
export const stimme = (alle: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined => {
  const da = alle.filter((v) => v.localService && /^de\b/i.test(v.lang));
  return da.find((v) => v.default) ?? da.find((v) => /^de[-_]DE/i.test(v.lang)) ?? da[0];
};

const GROESSER = ['Größere Schrift', 'Noch größere Schrift', 'Normale Schrift'] as const;

export function leiste(app: HTMLElement): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'leiste';
  nav.setAttribute('aria-label', 'Lesehilfen');
  const knopf = (): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    nav.append(b);
    return b;
  };

  // ---- Vorlesen ----
  const synth = window.speechSynthesis as SpeechSynthesis | undefined;
  if (synth) {
    const b = knopf();
    let lauf = 0; // jede Runde hat eine Nummer, damit Nachzügler einer alten nichts mehr ändern
    let liest = false;
    let seite = '';
    const titel = (): string => [...app.querySelectorAll('h1')].map((h) => h.textContent).join('|');
    const zeige = (text: string): void => void (b.textContent = text);
    const stopp = (): void => {
      lauf += 1;
      liest = false;
      synth.cancel();
      zeige('Vorlesen');
    };
    b.onclick = () => {
      if (liest) return stopp();
      const v = stimme(synth.getVoices());
      if (!v) {
        zeige('Keine deutsche Stimme');
        ansage('Auf diesem Gerät fehlt eine deutsche Stimme.');
        return;
      }
      synth.cancel();
      const runde = ++lauf;
      const texte = vorleseText(app);
      if (!texte.length) return;
      liest = true;
      seite = titel();
      zeige('Vorlesen stoppen');
      texte.forEach((t, i) => {
        const u = new SpeechSynthesisUtterance(t);
        u.voice = v;
        u.lang = v.lang;
        u.rate = 0.95;
        if (i === texte.length - 1) u.onend = () => void (runde === lauf && stopp());
        u.onerror = () => void (runde === lauf && stopp());
        synth.speak(u);
      });
    };
    synth.getVoices(); // manche Browser laden die Stimmen erst nach der ersten Anfrage
    zeige('Vorlesen');
    // Neuer Abschnitt: nicht weiter den alten vorlesen. Ein gesetzter Haken unterbricht nicht.
    new MutationObserver(() => {
      if (liest && titel() !== seite) stopp();
    }).observe(app, { childList: true });
    window.addEventListener('pagehide', stopp);
  }

  // ---- Schriftgröße ----
  const s = knopf();
  const anwenden = (): void => {
    const n = lesen().schrift;
    document.documentElement.dataset.schrift = String(n);
    s.textContent = GROESSER[n];
  };
  s.onclick = () => {
    aendern((d) => void (d.schrift = SCHRIFTEN[(d.schrift + 1) % SCHRIFTEN.length]!));
    anwenden();
  };
  window.addEventListener('hashchange', anwenden); // nach „Fortschritt löschen“ wieder normal
  anwenden();
  return nav;
}
