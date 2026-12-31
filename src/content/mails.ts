// Übungs-Mails (drei gefälschte, zwei echte) und Handy-Nachrichten (je eine). Firmen und Personen sind erfunden, .example-Adressen gibt es nicht.

/** Auffällige Stelle: angezeigter Text, Überschrift und Erklärung */
export interface Stelle {
  text: string;
  titel: string;
  warum: string;
  /** sieht aus wie ein Knopf */
  knopf?: true;
}

export interface UebungsMail {
  von: string;
  adresse: Stelle | string;
  /** fehlt bei Handy-Nachrichten */
  betreff?: string;
  /** Text ohne Auffälligkeit oder antippbare Stelle */
  teile: (string | Stelle)[];
  /** Was man wissen muss, um die Mail zu beurteilen. Bei jeder Mail nötig, sonst verrät es die echten. */
  lage: string;
  /** Nur bei echten Mails: Gründe, warum sie unbedenklich ist */
  echt?: [string, string][];
}

export const MAILS: readonly UebungsMail[] = [
  {
    von: 'Nordpaket Kundenservice',
    adresse: { text: 'info@nordpakket-zoll.example', titel: 'Der Absender passt nicht', warum: 'Der Name sieht echt aus, die Adresse dahinter nicht: „pakket“ mit zwei k und eine fremde Endung.' },
    betreff: 'Ihr Paket wartet!',
    lage: 'Stellen Sie sich vor: Sie haben vor Kurzem etwas im Internet bestellt.',
    teile: [
      { text: 'Sehr geehrter Kunde,', titel: 'Die Anrede ist allgemein', warum: 'Wer Sie als Kunden kennt, nennt meist Ihren Namen. Allein ist das aber noch kein Beweis.' },
      'Ihre Sendung konnte nicht zugestellt werden. Es fehlen 1,99 € Zollgebühr.',
      { text: 'Zahlen Sie innerhalb von 12 Stunden, sonst wird das Paket vernichtet.', titel: 'Der Zeitdruck ist Absicht', warum: 'Wer sich beeilt, prüft nicht. Je eiliger es klingt, desto mehr Zeit dürfen Sie sich lassen.' },
      { text: 'Jetzt mit Karte bezahlen', titel: 'Der Knopf ist die Falle', warum: 'Er führt zu einer nachgebauten Seite. Dort geht es um Ihre Kartendaten, nicht um 1,99 €.', knopf: true },
    ],
  },
  {
    von: 'Zahnarztpraxis Lindner',
    adresse: 'praxis@zahnarzt-lindner.example',
    betreff: 'Ihr Termin am Dienstag',
    lage: 'Stellen Sie sich vor: Sie heißen Maria Berger und haben dort einen Termin.',
    teile: ['Guten Tag Maria Berger,', 'wir erinnern Sie an Ihren Termin am Dienstag um 10 Uhr.', 'Passt es nicht, rufen Sie uns bitte in der Praxis an.'],
    echt: [
      ['Sie wird erwartet', 'Den Termin haben Sie selbst vereinbart, Tag und Uhrzeit stimmen.'],
      ['Sie verlangt nichts', 'Kein Link, kein Anhang, kein Geld, keine Daten.'],
      ['Sie drängt nicht', 'Niemand droht oder setzt eine Frist.'],
    ],
  },
  {
    von: 'Stadtbank Sicherheitsteam',
    adresse: 'service@stadtbank.example',
    betreff: 'Ihr TAN-Verfahren läuft ab',
    lage: 'Stellen Sie sich vor: Sie haben Ihr Konto bei der Stadtbank.',
    teile: [
      'Guten Tag,',
      'wir verbessern den Schutz Ihres Kontos.',
      { text: 'Bitte bestätigen Sie dafür Ihre Zugangsdaten und eine TAN.', titel: 'Danach fragt keine Bank', warum: 'Zugangsdaten und TAN verlangt keine Bank per Mail. Mit der TAN geben Sie Betrügern eine Überweisung frei.' },
      { text: 'QR-Code mit dem Handy scannen', titel: 'Ein QR-Code ist auch nur ein Link', warum: 'Er versteckt die Adresse sogar noch besser. Scannen Sie nie einen Code aus einer unerwarteten Mail.', knopf: true },
      { text: 'Rückfragen nur unter der Nummer in dieser Mail.', titel: 'Die Nummer gehört den Betrügern', warum: 'Nehmen Sie die Nummer von Ihrer Bankkarte oder vom Kontoauszug.' },
    ],
  },
  {
    von: 'Sabine Keller',
    adresse: 'sabine.keller@post.example',
    betreff: 'Kurze Bitte',
    lage: 'Stellen Sie sich vor: Sabine ist eine alte Freundin von Ihnen.',
    teile: [
      'Hallo, hier ist Sabine.',
      { text: 'Ich kann gerade nicht telefonieren, schreib mir bitte nur hier.', titel: 'Sie sollen nicht nachfragen', warum: 'Die Adresse kann stimmen und trotzdem schreibt ein Fremder, wenn Sabines Postfach geknackt wurde. Ein Anruf würde das aufdecken.' },
      { text: 'Kannst du drei Gutscheinkarten kaufen und mir die Codes schicken?', titel: 'Gutscheincodes sind wie Bargeld', warum: 'Wer den Code hat, hat das Geld. Zurückholen lässt es sich kaum. Darum lieben Betrüger diese Karten.' },
      { text: 'Bitte sag den anderen nichts, es soll eine Überraschung sein.', titel: 'Geheimhaltung ist ein Warnzeichen', warum: 'Niemand soll Sie warnen können. Rufen Sie Sabine unter der Nummer an, die Sie schon haben.' },
    ],
  },
  {
    von: 'Buchhandlung Sommer',
    adresse: 'laden@buchhandlung-sommer.example',
    betreff: 'Ihr Buch ist da',
    lage: 'Stellen Sie sich vor: Sie heißen Maria Berger und haben gestern im Laden ein Buch bestellt.',
    teile: ['Guten Tag Maria Berger,', 'Ihr bestelltes Buch liegt für Sie bereit. Wir heben es zwei Wochen auf.', 'Sie bezahlen wie immer bei der Abholung an der Kasse.'],
    echt: [
      ['Sie passt zu Ihrer Bestellung', 'Laden, Name und Buch stimmen. Beim falschen Paket fehlte jede Angabe, worum es geht.'],
      ['Bezahlt wird im Laden', 'Es geht zwar um Geld, aber niemand will es über einen Link.'],
      ['Sie haben Zeit', 'Zwei Wochen sind kein Druck.'],
    ],
  },
  {
    von: 'Unbekannte Nummer',
    adresse: 'Neuer Chat',
    lage: 'Stellen Sie sich vor: Sie haben ein erwachsenes Kind.',
    teile: [
      { text: 'Hallo Mama, mein Handy ist kaputt. Das ist meine neue Nummer.', titel: 'Kein Name, neue Nummer', warum: 'Betrüger schicken diesen Satz an Tausende. Irgendjemand hat immer ein Kind.' },
      { text: 'Kannst du heute noch eine Rechnung für mich überweisen?', titel: 'Es geht um Geld, und zwar sofort', warum: 'Das überwiesene Geld landet bei Fremden und ist meist verloren.' },
      { text: 'Anrufen geht nicht, das Mikrofon ist auch kaputt.', titel: 'Die Ausrede gegen Ihren Anruf', warum: 'Rufen Sie die alte Nummer an. Geht Ihr Kind dort ran, ist der Schwindel aufgeflogen.' },
    ],
  },
  {
    von: 'Tim',
    adresse: 'Gespeicherter Kontakt, bisheriger Chat',
    lage: 'Stellen Sie sich vor: Ihr Enkel Tim kommt heute zum Essen.',
    teile: ['Mein Zug hat 20 Minuten Verspätung.', 'Fangt ruhig schon mit dem Essen an!'],
    echt: [
      ['Der Chat ist bekannt', 'Die Nachricht steht unter Ihren früheren Nachrichten mit Tim.'],
      ['Sie verlangt nichts', 'Kein Geld, kein Code, kein Link.'],
      ['Sie passt zum Tag', 'Sie wissen, dass Tim unterwegs ist.'],
    ],
  },
];

export const stellenVon = (m: UebungsMail): Stelle[] =>
  [m.adresse, ...m.teile].filter((t): t is Stelle => typeof t !== 'string');
