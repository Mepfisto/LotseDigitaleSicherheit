import { abschluss, ansage, html, knopf, kopf, type Ansicht, type Sicher } from '../ui.ts';
import { anzuenden } from '../store.ts';
import { MAILS, stellenVon, type Stelle } from '../content/mails.ts';

const ZAHL = ['Null', 'Eine', 'Zwei', 'Drei', 'Vier'];

export function mail(): Ansicht {
  let nr = 0;
  let gefunden: number[] = [];
  let letzte: number | null = null;

  const finden = (n: number): void => {
    const s = stellenVon(MAILS[nr]!)[n];
    if (!s) return;
    letzte = n;
    if (!gefunden.includes(n)) gefunden = [...gefunden, n];
    ansage(`${s.titel}. ${s.warum}`);
  };

  return {
    titel: 'Mails',
    zeigen() {
      const m = MAILS[nr];
      if (!m)
        return abschluss('Mails', html`<p>Im Alltag reicht eine einzige Gewohnheit:</p><p class="gross">Nie über den Link in der Mail. Immer selbst hingehen.</p><p>Öffnen Sie die App oder tippen Sie die Adresse selbst ein. Ist etwas dran, steht es dort auch.</p><p><strong>Gute Fälschungen haben keine Fehler mehr.</strong> Sauberes Deutsch und ein echtes Logo beweisen nichts. Das gilt auch für SMS und WhatsApp.</p>`);
      const stellen = stellenVon(m);
      const alle = gefunden.length === stellen.length;
      const tipp = letzte === null ? null : stellen[letzte]!;
      const stelle = (s: Stelle, inhalt: Sicher): Sicher => {
        const n = stellen.indexOf(s);
        return html`<button type="button" class="stelle ${s.knopf ? 'link' : ''} ${letzte === n ? 'zuletzt' : ''}" data-a="finden:${n}" aria-pressed="${gefunden.includes(n) ? 'true' : 'false'}">${inhalt}</button>`;
      };
      const absender = (adresse: string): Sicher => html`<strong>${m.von}</strong><br>${adresse}`;
      return html`${kopf()}<main><h1>${ZAHL[stellen.length]} Dinge stimmen hier nicht</h1><p>Mail ${nr + 1} von ${MAILS.length}. Tippen Sie an, was Ihnen komisch vorkommt.</p>
      <article class="mail" aria-label="Übungs-Mail"><small>Übung, keine echte Mail</small><div>
      ${typeof m.adresse === 'string' ? html`<p>${absender(m.adresse)}</p>` : stelle(m.adresse, absender(m.adresse.text))}
      <p class="betreff">${m.betreff}</p>
      ${m.teile.map((t) => (typeof t === 'string' ? html`<p>${t}</p>` : stelle(t, html`${t.text}`)))}</div></article>
      <section class="tipp"><h2>${tipp ? tipp.titel : 'Lassen Sie sich Zeit'}</h2><p>${tipp ? tipp.warum : 'Hier kann nichts passieren. Alles in dieser Mail ist nur nachgebaut.'}</p></section>
      <div class="unten">${knopf('weiter', !alle ? `${gefunden.length} von ${stellen.length} gefunden. Tipp zeigen` : nr === MAILS.length - 1 ? 'Alle gefunden, Etappe abschließen' : 'Alle gefunden, nächste Mail', alle ? 'haupt' : 'neben')}</div></main>`;
    },
    aktionen: {
      finden: (n) => finden(Number(n)),
      weiter: () => {
        const offen = stellenVon(MAILS[nr]!).findIndex((_, n) => !gefunden.includes(n));
        if (offen >= 0) return finden(offen);
        if (nr === MAILS.length - 1) anzuenden('mail');
        nr += 1;
        gefunden = [];
        letzte = null;
        return 'oben';
      },
    },
  };
}
