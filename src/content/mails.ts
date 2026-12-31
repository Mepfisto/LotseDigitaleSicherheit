// Übungs-Mails, von leicht bis schwer. Firmen und Personen sind erfunden, .example-Adressen gibt es nicht.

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
  betreff: string;
  /** Text ohne Auffälligkeit oder antippbare Stelle */
  teile: (string | Stelle)[];
}

export const MAILS: readonly UebungsMail[] = [
  {
    von: 'Nordpaket Kundenservice',
    adresse: { text: 'info@nordpakket-zoll.example', titel: 'Der Absender passt nicht', warum: 'Der Name sieht echt aus, die Adresse dahinter nicht: „pakket“ mit zwei k und eine fremde Endung.' },
    betreff: 'Ihr Paket wartet!',
    teile: [
      { text: 'Sehr geehrter Kunde,', titel: 'Die Anrede ist allgemein', warum: 'Wer Sie als Kunden kennt, nennt meist Ihren Namen. Allein ist das aber noch kein Beweis.' },
      'Ihre Sendung konnte nicht zugestellt werden. Es fehlen 1,99 € Zollgebühr.',
      { text: 'Zahlen Sie innerhalb von 12 Stunden, sonst wird das Paket vernichtet.', titel: 'Der Zeitdruck ist Absicht', warum: 'Wer sich beeilt, prüft nicht. Je eiliger es klingt, desto mehr Zeit dürfen Sie sich lassen.' },
      { text: 'Jetzt mit Karte bezahlen', titel: 'Der Knopf ist die Falle', warum: 'Er führt zu einer nachgebauten Seite. Dort geht es um Ihre Kartendaten, nicht um 1,99 €.', knopf: true },
    ],
  },
  {
    von: 'Stadtbank Sicherheitsteam',
    adresse: 'service@stadtbank.example',
    betreff: 'Ihr TAN-Verfahren läuft ab',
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
    teile: [
      'Hallo, hier ist Sabine.',
      { text: 'Ich kann gerade nicht telefonieren, schreib mir bitte nur hier.', titel: 'Sie sollen nicht nachfragen', warum: 'Die Adresse kann stimmen und trotzdem schreibt ein Fremder, wenn Sabines Postfach geknackt wurde. Ein Anruf würde das aufdecken.' },
      { text: 'Kannst du drei Gutscheinkarten kaufen und mir die Codes schicken?', titel: 'Gutscheincodes sind wie Bargeld', warum: 'Wer den Code hat, hat das Geld. Zurückholen lässt es sich kaum. Darum lieben Betrüger diese Karten.' },
      { text: 'Bitte sag den anderen nichts, es soll eine Überraschung sein.', titel: 'Geheimhaltung ist ein Warnzeichen', warum: 'Niemand soll Sie warnen können. Rufen Sie Sabine unter der Nummer an, die Sie schon haben.' },
    ],
  },
];

export const stellenVon = (m: UebungsMail): Stelle[] =>
  [m.adresse, ...m.teile].filter((t): t is Stelle => typeof t !== 'string');
