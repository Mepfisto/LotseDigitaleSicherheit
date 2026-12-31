import { html, knopf, kopf, schritte, type Ansicht } from '../ui.ts';
import { aendern, anzuenden, lesen, umschalten } from '../store.ts';

/** Bevorzugte Methoden zuerst, Einordnung nach dem BSI (docs/quellen.md) */
const METHODEN = [
  ['Am besten: Passkey', 'Sie bestätigen mit Gesicht, Finger oder Gerätecode. Auf nachgebauten Seiten funktioniert er nicht. Ein Sicherheitsschlüssel für den USB-Anschluss ist ebenso gut.'],
  ['Gut: Authenticator-App', 'Sie zeigt alle 30 Sekunden einen neuen Code, zum Beispiel Google oder Microsoft Authenticator.'],
  ['Zur Not: Code per SMS oder Mail', 'Lässt sich leichter abfangen, ist aber besser als nur ein Passwort.'],
] as const;

const L = [
  { name: '2-Faktor-Authentifizierung', warum: 'Passwort allein genügt Dieben nicht mehr', methoden: true, s: ['Beim E-Mail-Konto anfangen, denn darüber lassen sich alle anderen zurücksetzen.', 'Dort unter „Sicherheit“ die 2-Faktor-Authentifizierung einschalten. Manchmal heißt sie „Bestätigung in zwei Schritten“.', 'Die beste angebotene Methode aus der Liste unten wählen.', 'Die Ersatzcodes ausdrucken und zum Masterpasswort legen.'] },
  { name: 'Sicherungskopie', methoden: false, warum: 'Fotos und Dokumente überleben jeden Defekt', s: ['Eine externe Festplatte anschließen.', 'Am Mac „Time Machine“ öffnen, unter Windows nach „Dateiversionsverlauf“ suchen.', 'Danach die Festplatte wieder abziehen. So bleibt sie auch bei einem Angriff heil.'] },
  { name: 'Bildschirmsperre', methoden: false, warum: 'Ein verlorenes Handy bleibt verschlossen', s: ['In den Einstellungen nach „Code“ oder „Bildschirmsperre“ suchen.', 'Mindestens sechs Ziffern wählen, kein Geburtsdatum.', 'Die Ortung einschalten: „Wo ist?“ bei Apple, „Mein Gerät finden“ bei Android.'] },
];

export function extra(): Ansicht {
  let offen = [0, 1, 2].find((i) => !lesen().extra.includes(i)) ?? -1;
  return {
    titel: 'Extra-Schutz',
    zeigen() {
      const fertig = lesen().extra;
      const alle = fertig.length === 3;
      return html`${kopf()}<main><h1>Drei Handgriffe, die viel bewirken</h1><p>Die Reihenfolge ist egal. Haken Sie ab, was erledigt ist.</p>
      <div class="falten">${L.map((t, i) => {
        const da = fertig.includes(i);
        return html`<section><h2><button type="button" data-a="auf:${i}" aria-expanded="${i === offen ? 'true' : 'false'}">${da
          ? html`<svg role="img" aria-label="Erledigt:" viewBox="-20 -20 40 40"><circle r="18" fill="#F9CF4F"/><path d="M-7 0L-2 6L8 -6" fill="none" stroke="#14273A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
          : html`<svg aria-hidden="true" viewBox="-20 -20 40 40"><circle r="14" fill="#FFFFFF" stroke="#14273A" stroke-width="2.5"/></svg>`}<span><strong>${t.name}</strong><small>${t.warum}</small></span></button></h2>${i === offen ? html`<div>${schritte(t.s)}${t.methoden
          ? html`<h3>Welche Methode?</h3><ol class="liste">${METHODEN.map(([n, x]) => html`<li><strong>${n}.</strong> ${x}</li>`)}</ol><p class="wichtig"><strong>Den Code nie weitergeben.</strong> Auch nicht am Telefon oder an Ihre Bank.</p>`
          : null}${knopf(`haken:${i}`, da ? 'Doch noch offen' : 'Erledigt', 'neben')}</div>` : null}</section>`;
      })}</div>
      <div class="unten">${alle ? html`<p class="gross">Das Leuchtfeuer „Extra-Schutz“ brennt.</p><a class="knopf neben" href="#/monatscheck">Monatliche Erinnerung einrichten</a>` : null}<a class="knopf ${alle ? 'haupt' : 'neben'}" href="#/">${alle ? 'Zurück zur Karte' : 'Später weitermachen'}</a></div></main>`;
    },
    aktionen: {
      auf: (i) => void (offen = offen === Number(i) ? -1 : Number(i)),
      haken: (w) => {
        const i = Number(w);
        const war = lesen().extra.includes(i);
        aendern((d) => void (d.extra = umschalten(d.extra, i)));
        const da = lesen().extra;
        if (da.length === 3) anzuenden('extra');
        offen = war ? i : ([0, 1, 2].find((x) => !da.includes(x)) ?? -1);
      },
    },
  };
}
