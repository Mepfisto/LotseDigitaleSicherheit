import { html, knopf, kopf, schritte, type Ansicht } from '../ui.ts';
import { aendern, anzuenden, lesen, umschalten } from '../store.ts';

const L = [
  { name: 'Zweite Sicherung', warum: 'Passwort allein genügt Dieben nicht mehr', s: ['Beim E-Mail-Konto anfangen, denn darüber lassen sich alle anderen zurücksetzen.', 'Dort unter „Sicherheit“ die Bestätigung in zwei Schritten einschalten.', 'Die Ersatzcodes ausdrucken und zum Masterpasswort legen.'] },
  { name: 'Sicherungskopie', warum: 'Fotos und Dokumente überleben jeden Defekt', s: ['Eine externe Festplatte anschließen.', 'Am Mac „Time Machine“ öffnen, unter Windows nach „Dateiversionsverlauf“ suchen.', 'Danach die Festplatte wieder abziehen. So bleibt sie auch bei einem Angriff heil.'] },
  { name: 'Bildschirmsperre', warum: 'Ein verlorenes Handy bleibt verschlossen', s: ['In den Einstellungen nach „Code“ oder „Bildschirmsperre“ suchen.', 'Mindestens sechs Ziffern wählen, kein Geburtsdatum.', 'Die Ortung einschalten: „Wo ist?“ bei Apple, „Mein Gerät finden“ bei Android.'] },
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
          : html`<svg aria-hidden="true" viewBox="-20 -20 40 40"><circle r="14" fill="#FFFFFF" stroke="#14273A" stroke-width="2.5"/></svg>`}<span><strong>${t.name}</strong><small>${t.warum}</small></span></button></h2>${i === offen ? html`<div>${schritte(t.s)}${knopf(`haken:${i}`, da ? 'Doch noch offen' : 'Erledigt', 'neben')}</div>` : null}</section>`;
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
