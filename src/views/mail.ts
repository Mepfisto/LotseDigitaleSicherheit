import { abschluss, ansage, html, knopf, kopf, type Ansicht, type Sicher } from '../ui.ts';
import { anzuenden } from '../store.ts';
import { MAILS, stellenVon, type Stelle } from '../content/mails.ts';

const ZAHL = ['Null', 'Eine', 'Zwei', 'Drei', 'Vier'];

export function mail(): Ansicht {
  let nr = 0;
  /** null = noch nicht beurteilt, sonst ob das Urteil stimmte */
  let richtig: boolean | null = null;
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
        return abschluss('Mails', html`<p>Im Alltag reicht eine einzige Gewohnheit:</p><p class="gross">Nie über den Link in der Mail. Immer selbst hingehen.</p><p>Öffnen Sie die App oder tippen Sie die Adresse selbst ein. Ist etwas dran, steht es dort auch.</p><p><strong>Gute Fälschungen haben keine Fehler mehr.</strong> Sauberes Deutsch und ein echtes Logo beweisen nichts. Das gilt auch für SMS, WhatsApp und QR-Codes.</p>`);
      const stellen = stellenVon(m);
      const alle = gefunden.length === stellen.length;
      const tipp = letzte === null ? null : stellen[letzte]!;
      const letzteMail = nr === MAILS.length - 1;
      const art = m.betreff ? 'Mail' : 'Nachricht';
      const gleiche = MAILS.filter((x) => !x.betreff === !m.betreff);
      const suchen = richtig !== null && !m.echt;

      // Vor dem Urteil sehen auffällige Stellen aus wie normaler Text
      const teil = (s: Stelle | string, inhalt: Sicher): Sicher => {
        if (typeof s === 'string') return html`<p>${inhalt}</p>`;
        if (!suchen) return html`<p class="${s.knopf ? 'wie-link' : ''}">${inhalt}</p>`;
        const n = stellen.indexOf(s);
        return html`<button type="button" class="stelle ${s.knopf ? 'link' : ''} ${letzte === n ? 'zuletzt' : ''}" data-a="finden:${n}" aria-pressed="${gefunden.includes(n) ? 'true' : 'false'}">${inhalt}</button>`;
      };
      const text = (s: Stelle | string): string => (typeof s === 'string' ? s : s.text);

      const titel = richtig === null ? 'Echt oder Betrug?' : m.echt ? (richtig ? `Richtig, diese ${art} ist echt` : `Diese ${art} ist echt`) : richtig ? 'Richtig, das ist Betrug' : 'Vorsicht, das ist Betrug';
      const einleitung =
        richtig === null
          ? `${art} ${gleiche.indexOf(m) + 1} von ${gleiche.length}. ${m.lage}`
          : m.echt
            ? 'Nicht alles ist eine Falle. Drei Dinge sprechen für diese:'
            : `${ZAHL[stellen.length]} Dinge stimmen nicht. Tippen Sie an, was Ihnen komisch vorkommt.`;

      return html`${kopf()}<main><h1>${titel}</h1><p>${einleitung}</p>
      ${richtig !== null && m.echt ? html`<ul class="striche">${m.echt.map(([t, x]) => html`<li><strong>${t}.</strong> ${x}</li>`)}</ul>` : null}
      <article class="mail ${m.betreff ? '' : 'chat'}" aria-label="Übungs-${art}"><small>Übung, keine wirkliche ${art}</small><div>
      ${teil(m.adresse, html`<strong>${m.von}</strong><br>${text(m.adresse)}`)}
      ${m.betreff ? html`<p class="betreff">${m.betreff}</p>` : null}
      ${m.teile.map((t) => teil(t, html`${text(t)}`))}</div></article>
      ${suchen ? html`<section class="tipp"><h2>${tipp ? tipp.titel : 'Lassen Sie sich Zeit'}</h2><p>${tipp ? tipp.warum : 'Hier kann nichts passieren. Alles ist nur nachgebaut.'}</p></section>` : null}
      ${richtig !== null && m.echt ? html`<p class="kasten"><strong>Auch hier gilt:</strong> Rufen Sie unter der Nummer an, die Sie schon kennen.</p>` : null}
      <div class="unten">${
        richtig === null
          ? html`<div class="reiter viele">${knopf('urteil:echt', 'Echt', 'neben')}${knopf('urteil:betrug', 'Betrug', 'neben')}</div>`
          : alle
            ? knopf('weiter', letzteMail ? 'Etappe abschließen' : MAILS[nr + 1]!.betreff ? 'Nächste Mail' : 'Weiter zur Handy-Nachricht')
            : knopf('weiter', `${gefunden.length} von ${stellen.length} gefunden. Tipp zeigen`, 'neben')
      }</div></main>`;
    },
    aktionen: {
      urteil: (u) => {
        richtig = (u === 'echt') === !!MAILS[nr]!.echt;
        return 'oben';
      },
      finden: (n) => finden(Number(n)),
      weiter: () => {
        const offen = stellenVon(MAILS[nr]!).findIndex((_, n) => !gefunden.includes(n));
        if (offen >= 0) return finden(offen);
        if (nr === MAILS.length - 1) anzuenden('mail');
        nr += 1;
        richtig = null;
        gefunden = [];
        letzte = null;
        return 'oben';
      },
    },
  };
}
