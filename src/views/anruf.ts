import { abschluss, html, knopf, kopf, type Ansicht } from '../ui.ts';
import { anzuenden } from '../store.ts';

// Grundsatz: Die richtige Reaktion ist immer wortlos. Aus wenigen Worten kann eine KI die Stimme nachahmen.
export const ANRUFE: { wer: string; display: string; satz: string; antworten: [string, boolean][]; warum: string; merk: string }[] = [
  { wer: 'Ihre Bank', display: 'Die Nummer im Display stimmt', satz: '„Auf Ihrem Konto läuft gerade eine Abbuchung über 2.400 €. Nennen Sie mir schnell die TAN, dann stoppe ich das.“',
    antworten: [['„Moment, ich lese sie Ihnen vor.“', false], ['Nichts sagen, auflegen und selbst bei der Bank anrufen.', true]],
    warum: 'Die Nummer im Display lässt sich fälschen. Mit der TAN geben Sie die Abbuchung erst frei. Sagen Sie nichts: Aus wenigen Worten kann eine KI Ihre Stimme nachahmen.', merk: 'Keine Bank fragt am Telefon nach TAN, PIN oder Passwort.' },
  { wer: 'Technischer Support', display: 'Unbekannte Nummer', satz: '„Ihr Computer verschickt Viren. Installieren Sie bitte ein kleines Programm, dann repariere ich das für Sie.“',
    antworten: [['Nichts sagen und sofort auflegen.', true], ['„Gut, dass Sie anrufen. Wie heißt das Programm?“', false]],
    warum: 'Mit dem Programm steuert der Anrufer Ihren Computer. Echte Hersteller rufen nicht von sich aus an. Sagen Sie nichts, auch kein „Nein danke“: Ihre Stimme kann aufgezeichnet und per KI nachgeahmt werden.', merk: 'Wer ungefragt Hilfe anbietet, bekommt keinen Zugriff.' },
  { wer: 'Ihr Kind', display: 'Neue Nummer', satz: '„Ich bin’s! Ich hatte einen Unfall und brauche sofort Geld. Bitte sag niemandem etwas.“',
    antworten: [['„Um Himmels willen, wie viel brauchst du?“', false], ['Nichts sagen, auflegen und die alte Nummer Ihres Kindes anrufen.', true]],
    warum: 'Die Stimme Ihres Kindes kann von einer KI stammen. Sagen Sie nichts, sonst liefern Sie auch Ihre eigene. Schreck und Geheimhaltung sollen Sie am Nachdenken hindern.', merk: 'Schweigen, auflegen, selbst anrufen.' },
];

export function anruf(): Ansicht {
  let i = 0;
  let wahl: boolean | null = null;
  return {
    titel: 'Anrufe',
    zeigen() {
      const c = ANRUFE[i];
      if (!c)
        return abschluss('Anrufe', html`<p class="gross">Nichts sagen, einfach auflegen. Das ist nicht unhöflich.</p><p>Schon wenige Worte können reichen, um Ihre Stimme per KI nachzuahmen. Rufen Sie danach selbst an, unter einer Nummer, die Sie schon kennen.</p><h2>Ein Familienwort vereinbaren</h2><p>Wählen Sie mit Ihrer Familie ein Wort, das nur Sie kennen. Fragen Sie erst danach, wenn Sie selbst angerufen haben.</p>`);
      return html`${kopf()}<main><h1>Was tun Sie jetzt?</h1><p>Probe-Anruf ${i + 1} von ${ANRUFE.length}. Es klingelt nicht wirklich.</p>
      <section class="anruf" aria-label="Probe-Anruf"><div><svg aria-hidden="true" width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="26" fill="#F9CF4F"/><path d="M18 14l5 0 2.5 7-3.5 2.5a17 17 0 0 0 7 7l2.5-3.5 7 2.5v5a3 3 0 0 1-3 3A21 21 0 0 1 15 17a3 3 0 0 1 3-3z" fill="#14273A"/></svg><p><strong>${c.wer}</strong><small>${c.display}</small></p></div><p>${c.satz}</p></section>
      ${wahl === null
        ? html`<h2>Ihre Reaktion</h2><div class="stapel">${c.antworten.map(([t], n) => html`<button type="button" class="wahl" data-a="antwort:${n}">${t}</button>`)}</div>`
        : html`<h1 class="urteil">${wahl ? 'Genau richtig' : 'Darauf fallen viele herein. Gut, dass es nur eine Übung war.'}</h1><p>${c.warum}</p><p class="kasten"><strong>Merksatz:</strong> ${c.merk}</p><div class="unten">${knopf('weiter', i === ANRUFE.length - 1 ? 'Etappe abschließen' : 'Nächster Anruf')}</div>`}
      </main>`;
    },
    aktionen: {
      antwort: (n) => {
        wahl = ANRUFE[i]!.antworten[Number(n)]![1];
      },
      weiter: () => {
        if (i === ANRUFE.length - 1) anzuenden('anruf');
        i += 1;
        wahl = null;
        return 'oben';
      },
    },
  };
}
