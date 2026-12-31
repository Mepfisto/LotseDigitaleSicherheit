import { html, knopf, schritte, type Ansicht } from '../ui.ts';

const C = [
  { name: 'Ich habe auf einen Link getippt', geld: false, s: ['Die Seite schließen und nichts eingeben.', 'Nichts installieren, auch wenn ein Fenster dazu drängt.', 'Etwas heruntergeladen? Nicht öffnen, sondern löschen.', 'Haben Sie nichts eingegeben, ist meist nichts passiert.'] },
  { name: 'Ich habe ein Passwort eingegeben', geld: false, s: ['Das Passwort sofort beim echten Anbieter ändern.', 'Überall ändern, wo Sie dasselbe benutzen.', 'Dort alle fremden Geräte abmelden.', 'Die 2-Faktor-Authentifizierung einschalten.'] },
  { name: 'Ich habe Bankdaten oder eine TAN genannt', geld: true, s: ['Sofort Karte und Online-Banking sperren lassen.', 'Die Bank anrufen, mit der Nummer von der Karte.', 'Kontobewegungen prüfen und Abbuchungen melden.', 'Anzeige bei der Polizei erstatten.'] },
  { name: 'Jemand hatte Zugriff auf mein Gerät', geld: true, s: ['WLAN ausschalten oder das Kabel ziehen.', 'Von einem anderen Gerät aus Passwörter ändern, zuerst E-Mail und Bank.', 'Bank anrufen und Zugang sperren lassen.', 'Das Gerät von einer Fachkraft prüfen lassen, bevor es wieder online geht.'] },
];

export function notfall(): Ansicht {
  let i = -1;
  return {
    titel: 'Notfall',
    zeigen() {
      const c = C[i];
      return html`<div class="alarm"><a href="#/">Zur Karte</a><h1>Durchatmen. Das lässt sich regeln.</h1></div><main>${c
        ? html`<h2>${c.name}</h2><p>Der Reihe nach, eins nach dem anderen:</p>${schritte(c.s)}<div class="unten">${c.geld ? html`<a class="knopf rot" href="tel:116116">116 116 anrufen</a>` : null}${knopf('zurueck', 'Etwas anderes ist passiert', 'neben')}</div>`
        : html`<h2>Was ist passiert?</h2><div class="stapel">${C.map((x, n) => html`<button type="button" class="wahl" data-a="fall:${n}">${x.name}</button>`)}</div><div class="kasten unten"><p>Karte oder Online-Banking sperren</p><a class="nummer" href="tel:116116">116 116</a><p class="klein">Sperr-Notruf, rund um die Uhr. Aus dem deutschen Festnetz kostenlos, mobil können Gebühren anfallen. Aus dem Ausland: <a href="tel:+49116116">+49 116 116</a></p></div><a class="knopf neben" href="#/notfallblatt">Notfallblatt zum Ausdrucken</a>`}</main>`;
    },
    aktionen: {
      fall: (n) => {
        i = Number(n);
        return 'oben';
      },
      zurueck: () => {
        i = -1;
        return 'oben';
      },
    },
  };
}
