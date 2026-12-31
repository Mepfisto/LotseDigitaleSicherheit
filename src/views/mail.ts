import { abschluss, ansage, html, knopf, kopf, type Ansicht, type Sicher } from '../ui.ts';
import { anzuenden } from '../store.ts';

const T: Record<string, [string, string]> = {
  a: ['Der Absender passt nicht', 'Der Name sieht echt aus, die Adresse dahinter nicht: „pakket“ mit zwei k und eine fremde Endung.'],
  b: ['Die Anrede ist allgemein', 'Wer Sie als Kunden kennt, nennt meist Ihren Namen. Allein ist das aber noch kein Beweis.'],
  c: ['Der Zeitdruck ist Absicht', 'Wer sich beeilt, prüft nicht. Je eiliger es klingt, desto mehr Zeit dürfen Sie sich lassen.'],
  d: ['Der Knopf ist die Falle', 'Er führt zu einer nachgebauten Seite. Dort geht es um Ihre Kartendaten, nicht um 1,99 €.'],
};

export function mail(): Ansicht {
  let gefunden: string[] = [];
  let letzte = '';
  let ende = false;
  const finden = (k: string): void => {
    letzte = k;
    if (!gefunden.includes(k)) gefunden = [...gefunden, k];
    ansage(`${T[k]![0]}. ${T[k]![1]}`);
  };
  const stelle = (k: string, inhalt: Sicher, klasse = ''): Sicher =>
    html`<button type="button" class="stelle ${klasse} ${letzte === k ? 'zuletzt' : ''}" data-a="finden:${k}" aria-pressed="${gefunden.includes(k) ? 'true' : 'false'}">${inhalt}</button>`;
  return {
    titel: 'Mails',
    zeigen() {
      if (ende)
        return abschluss('Mails', html`<p>Im Alltag reicht eine einzige Gewohnheit:</p><p class="gross">Nie über den Link in der Mail. Immer selbst hingehen.</p><p>Öffnen Sie die App oder tippen Sie die Adresse selbst ein. Ist etwas dran, steht es dort auch.</p><p><strong>Gute Fälschungen haben keine Fehler mehr.</strong> Sauberes Deutsch und ein echtes Logo beweisen nichts. Das gilt auch für SMS und WhatsApp.</p>`);
      const alle = gefunden.length === 4;
      return html`${kopf()}<main><h1>Vier Dinge stimmen hier nicht</h1><p>Tippen Sie an, was Ihnen komisch vorkommt.</p>
      <article class="mail" aria-label="Übungs-Mail"><small>Übung, keine echte Mail</small><div>
      ${stelle('a', html`<strong>Nordpaket Kundenservice</strong><br>info@nordpakket-zoll.example`)}
      <p class="betreff">Ihr Paket wartet!</p>
      ${stelle('b', html`Sehr geehrter Kunde,`)}
      <p>Ihre Sendung konnte nicht zugestellt werden. Es fehlen 1,99 € Zollgebühr.</p>
      ${stelle('c', html`Zahlen Sie innerhalb von 12 Stunden, sonst wird das Paket vernichtet.`)}
      ${stelle('d', html`Jetzt mit Karte bezahlen`, 'link')}</div></article>
      <section class="tipp"><h2>${letzte ? T[letzte]![0] : 'Lassen Sie sich Zeit'}</h2><p>${letzte ? T[letzte]![1] : 'Hier kann nichts passieren. Auch der Knopf in der Mail ist nur nachgebaut.'}</p></section>
      <div class="unten">${knopf('weiter', alle ? 'Alle vier gefunden, weiter' : `${gefunden.length} von 4 gefunden. Tipp zeigen`, alle ? 'haupt' : 'neben')}</div></main>`;
    },
    aktionen: {
      finden,
      weiter: () => {
        if (gefunden.length < 4) return finden(['a', 'b', 'c', 'd'].find((k) => !gefunden.includes(k))!);
        anzuenden('mail');
        ende = true;
        return 'oben';
      },
    },
  };
}
