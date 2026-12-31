import { ansage, extern, haken, html, kopf, wahl, type Ansicht } from '../ui.ts';
import { aendern, checkFertig, checkPunkte, lesen, monat, umschalten } from '../store.ts';
import { googleLink, kalenderDatei, TAGE, type Tag } from '../kalender.ts';

const T = [
  ['Updates laufen noch', 'Gerät einmal neu starten, falls es darum bittet.'],
  ['Passwörter geprüft', 'Im Passwortmanager nach doppelten und gestohlenen sehen.'],
  ['Kontoauszug überflogen', 'Kennen Sie jede Abbuchung?'],
  ['Probe-Abo gekündigt', 'Nur falls Sie eines abgeschlossen haben.'],
  ['Umschlag und Notfallblatt geprüft', 'Nur im Januar: Ist der Umschlag noch zu, stimmen die Nummern?'],
] as const;
const NAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function monatscheck(jetzt = () => new Date()): Ansicht {
  return {
    titel: 'Monats-Check',
    zeigen() {
      const d = lesen();
      const heute = jetzt();
      const m = monat(heute);
      const an = d.checks[m] ?? [];
      const alle = checkFertig(d, m);
      const jahr = heute.getFullYear();
      const tag = d.erinnerung;
      return html`${kopf()}<main><h1>Fünf Minuten im Monat</h1><p>Kurz nachsehen, ob noch alles läuft.</p>
      <section class="jahr" aria-label="Ihr Jahr ${jahr}"><ol>${NAMEN.map((n, i) => {
        const da = checkFertig(d, monat(new Date(jahr, i, 1)));
        return html`<li class="${da ? 'an' : ''} ${i === heute.getMonth() ? 'jetzt' : ''}"><span aria-hidden="true">${n.slice(0, 3)}</span><span class="nur-vorlesen">${n}${da ? ', erledigt' : ''}</span></li>`;
      })}</ol><p>${alle ? `Der ${NAMEN[heute.getMonth()]} leuchtet. Bis ${NAMEN[(heute.getMonth() + 1) % 12]} ist nichts zu tun.` : 'Jeder Check bringt einen Monat zum Leuchten.'}</p></section>
      <div>${checkPunkte(m).map((i) => haken(`check:${i}`, an.includes(i), html`<strong>${T[i]![0]}</strong><br><small>${T[i]![1]}</small>`))}</div>
      ${checkPunkte(m).includes(4) ? html`<p class="kasten">Noch keinen Umschlag oder kein Blatt? Hier geht es zur <a href="#/vertrauensperson">Vertrauensperson</a> und zum <a href="#/notfallblatt">Notfallblatt</a>.</p>` : null}
      <p class="klein">Monat ausgelassen? Die Lichter bleiben an.</p>
      <section class="erinnern"><h2>Monatlich erinnern lassen</h2><p>Der Termin landet in Ihrem eigenen Kalender. Lotse erfährt davon nichts. An welchem Tag, jeweils um 10 Uhr?</p>
      <div class="reiter" role="group" aria-label="Tag im Monat">${TAGE.map((t) => wahl(`tag:${t}`, `Am ${t}.`, t === tag))}</div>
      ${tag
        ? html`<div class="stapel"><a class="knopf neben" href="${import.meta.env.BASE_URL}${kalenderDatei(tag)}" target="_blank">Für iPhone, Mac und Outlook</a>${extern(googleLink(tag, heute), 'Für den Google Kalender', 'knopf neben')}</div><p class="klein">Dann im Kalender noch auf „Hinzufügen“ oder „Speichern“ tippen. Nicht mehr gewünscht? Den Termin im Kalender löschen, dabei alle künftigen Termine wählen.</p>`
        : null}</section>
      <div class="unten"><a class="knopf ${alle ? 'haupt' : 'neben'}" href="#/">${alle ? 'Fertig für diesen Monat' : 'Später weitermachen'}</a></div></main>`;
    },
    aktionen: {
      check: (i) => {
        const m = monat(jetzt());
        aendern((d) => void (d.checks[m] = umschalten(d.checks[m] ?? [], Number(i))));
        if (checkFertig(lesen(), m)) ansage('Alles erledigt. Dieser Monat leuchtet.');
      },
      tag: (t) => aendern((d) => void (d.erinnerung = Number(t) as Tag)),
    },
  };
}
