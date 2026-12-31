// Passwortmanager: Eigenschaften für den Vorschlag und Anleitungen je Gerät.
// Stand der Prüfung: Dezember 2026, Quellen in docs/quellen.md. Keine Preise nennen, sie ändern sich zu oft.
import { MANAGER, type Geraet, type ManagerId, type Wunsch } from '../store.ts';

export const GERAET_NAME: Record<Geraet, string> = {
  iphone: 'iPhone oder iPad',
  mac: 'Mac',
  windows: 'Windows',
  android: 'Android',
  linux: 'Linux',
};

export const WUNSCH_TEXT: Record<Wunsch, { frage: string; ja: string; nein: string }> = {
  gratis: { frage: 'Es soll nichts kosten', ja: 'Kostenlos dauerhaft nutzbar', nein: 'Kostet nach der Probezeit Geld' },
  einfach: { frage: 'Möglichst wenig einrichten', ja: 'Auf Ihren Geräten schon dabei', nein: 'Muss erst installiert werden' },
  europa: { frage: 'Anbieter aus Europa', ja: 'Anbieter aus der Schweiz', nein: 'Anbieter sitzt nicht in Europa' },
  offen: { frage: 'Quelltext offen einsehbar', ja: 'Fachleute können den Quelltext prüfen', nein: 'Quelltext ist nicht vollständig offen' },
  pruefung: { frage: 'Findet doppelte Passwörter ohne Aufpreis', ja: 'Prüfung auf doppelte Passwörter ist enthalten', nein: 'Prüfung auf doppelte Passwörter kostet extra' },
  unabhaengig: { frage: 'Nicht von Apple oder Google abhängig', ja: 'Unabhängig von Apple und Google', nein: 'Gehört zum Apple- oder Google-Konto' },
  geprueft: { frage: 'Von einer Behörde ohne Mängel geprüft', ja: 'Das BSI fand 2025 keine Mängel im Aufbau', nein: 'Dazu ist uns kein solches BSI-Ergebnis bekannt' },
};

export interface Manager {
  id: ManagerId;
  name: string;
  kurz: string;
  hinweis: string;
  /** 2 = erfüllt, 1 = teilweise, 0 = nicht erfüllt */
  punkte: Record<Wunsch, 0 | 1 | 2>;
  teilweise?: Partial<Record<Wunsch, string>>;
  laden: string;
  konto: string;
  masterZweck: string;
  pruefOrt: string;
  pruefKosten: string;
  import: string;
}

export const M: Record<ManagerId, Manager> = {
  proton: {
    id: 'proton',
    name: 'Proton Pass',
    kurz: 'Kostenlos, aus der Schweiz, für alle Geräte',
    hinweis: 'Eine Warnung bei gestohlenen Daten gibt es nur in der Bezahlversion. Dafür nutzen Sie später einfach den kostenlosen Leak Checker.',
    punkte: { gratis: 2, einfach: 0, europa: 2, offen: 2, pruefung: 2, unabhaengig: 2, geprueft: 0 },
    laden: 'https://proton.me/de/pass/download',
    konto: 'Auf der Proton-Seite ein kostenloses Konto anlegen. Als Passwort nehmen Sie Ihr neues Masterpasswort.',
    masterZweck: 'Das Masterpasswort öffnet Ihren Tresor. Am besten wählt es der Zufall.',
    pruefOrt: 'den Hinweisen auf schwache und mehrfach benutzte Passwörter',
    pruefKosten: 'Nein. Diese Prüfung ist in der kostenlosen Version enthalten.',
    import: 'In Proton Pass die Einstellungen öffnen, „Importieren“ wählen, die Herkunft antippen und die Datei angeben.',
  },
  bitwarden: {
    id: 'bitwarden',
    name: 'Bitwarden',
    kurz: 'Kostenlos, quelloffen, für alle Geräte',
    hinweis: 'Die Berichte über doppelte Passwörter gehören zur Bezahlversion. Beim Anlegen können Sie einen Server in der EU wählen.',
    punkte: { gratis: 2, einfach: 0, europa: 1, offen: 2, pruefung: 0, unabhaengig: 2, geprueft: 0 },
    teilweise: { europa: 'Firma aus den USA, aber Server in der EU wählbar' },
    laden: 'https://bitwarden.com/de-de/download/',
    konto: 'Ein kostenloses Konto anlegen. Bei der Serverauswahl „bitwarden.eu“ nehmen und sich das merken. Als Passwort dient Ihr neues Masterpasswort.',
    masterZweck: 'Das Masterpasswort öffnet Ihren Tresor. Am besten wählt es der Zufall.',
    pruefOrt: 'den „Berichten“ auf der Internetseite Ihres Tresors',
    pruefKosten: 'Ja. Die Berichte gehören zur Bezahlversion, die Bitwarden jährlich abrechnet. Ohne sie gehen Sie Ihre Liste einmal selbst durch.',
    import: 'Am Computer auf der Bitwarden-Seite anmelden, „Importieren“ suchen, die Herkunft auswählen und die Datei angeben.',
  },
  onepassword: {
    id: 'onepassword',
    name: '1Password',
    kurz: 'Sehr gut geführt, kostet monatlich Geld',
    hinweis: 'Es gibt 14 Tage zum Ausprobieren, danach ein Abo. Eine kostenlose Version gibt es nicht.',
    punkte: { gratis: 0, einfach: 0, europa: 0, offen: 0, pruefung: 2, unabhaengig: 2, geprueft: 2 },
    laden: 'https://1password.com/de/downloads/',
    konto: 'Das Konto anlegen, Ihr neues Masterpasswort eintragen und das „Emergency Kit“ ausdrucken. Darauf steht ein geheimer Schlüssel, ohne den Sie sich auf neuen Geräten nicht anmelden können.',
    masterZweck: 'Das Masterpasswort öffnet Ihren Tresor. Am besten wählt es der Zufall.',
    pruefOrt: '„Watchtower“',
    pruefKosten: 'Nein. Die Prüfung ist im Abo enthalten, auch während der 14 Probetage.',
    import: 'In 1Password nach „Importieren“ suchen, die Herkunft auswählen und die Datei angeben.',
  },
  apple: {
    id: 'apple',
    name: 'Passwörter von Apple',
    kurz: 'Schon dabei, wenn Sie Apple nutzen',
    hinweis: 'Unter Windows klappt es über „iCloud für Windows“. Für Android und Linux gibt es nichts Passendes.',
    punkte: { gratis: 2, einfach: 2, europa: 0, offen: 0, pruefung: 2, unabhaengig: 0, geprueft: 0 },
    laden: 'https://support.apple.com/de-de/109016',
    konto: 'Sie brauchen kein neues Konto. Prüfen Sie nur, ob alle Geräte dasselbe Apple-Konto benutzen.',
    masterZweck: 'Bei Apple öffnet Ihr Gerätecode den Tresor. Die sechs Wörter schützen das Apple-Konto dahinter.',
    pruefOrt: '„Sicherheit“ in der App „Passwörter“',
    pruefKosten: 'Nein. Die Prüfung ist enthalten.',
    import: 'Am Mac die App „Passwörter“ öffnen und oben im Menü „Ablage“ den Import wählen. Unter Windows in „iCloud-Passwörter“ auf das Plus klicken, dann „Passwörter importieren“.',
  },
  google: {
    id: 'google',
    name: 'Google Passwortmanager',
    kurz: 'Schon dabei bei Android und Chrome',
    hinweis: 'Ohne eigene Passphrase könnte Google die Passwörter laut BSI theoretisch einsehen. Mit Passphrase nicht, dann funktioniert aber die Seite passwords.google.com nicht mehr.',
    punkte: { gratis: 2, einfach: 2, europa: 0, offen: 0, pruefung: 2, unabhaengig: 0, geprueft: 0 },
    laden: 'https://www.google.com/intl/de_de/chrome/',
    konto: 'Sie brauchen kein neues Konto, nur Ihr Google-Konto. Melden Sie sich überall mit demselben an.',
    masterZweck: 'Hier schützt das Passwort Ihres Google-Kontos den Tresor. Die sechs Wörter sind dafür da.',
    pruefOrt: '„Passwortcheck“',
    pruefKosten: 'Nein. Die Prüfung ist enthalten.',
    import: 'In Chrome den Google Passwortmanager öffnen, dann „Einstellungen“. Bei „Passwörter importieren“ auf „Datei auswählen“ klicken.',
  },
  lastpass: {
    id: 'lastpass',
    name: 'LastPass',
    kurz: 'Bekannt, aber mit schwerem Datendiebstahl 2022',
    hinweis: 'Diebe kopierten 2022 verschlüsselte Tresore von Kunden. Wer dort schon damals war, sollte seine Passwörter ändern. Kostenlos geht es nur am Computer oder am Handy, nicht beides.',
    punkte: { gratis: 1, einfach: 0, europa: 0, offen: 0, pruefung: 1, unabhaengig: 2, geprueft: 0 },
    teilweise: { gratis: 'Kostenlos nur für eine Geräteart', pruefung: 'Die volle Prüfung gehört zur Bezahlversion' },
    laden: 'https://www.lastpass.com/download',
    konto: 'Ein Konto anlegen und Ihr neues Masterpasswort eintragen. Entscheiden Sie bei der Gratisversion bewusst: Computer oder Handy.',
    masterZweck: 'Das Masterpasswort öffnet Ihren Tresor. Am besten wählt es der Zufall.',
    pruefOrt: 'dem „Sicherheits-Dashboard“',
    pruefKosten: 'Ja, für den vollen Umfang brauchen Sie die Bezahlversion. Es gibt 30 Tage zum Ausprobieren. Beenden Sie die Probe rechtzeitig.',
    import: 'Im LastPass-Tresor am Computer „Erweiterte Optionen“ öffnen, dann „Importieren“.',
  },
};

/** Warum ein Manager auf den gewählten Geräten nicht vollständig läuft, sonst null. */
export function passtNicht(id: ManagerId, geraete: readonly Geraet[]): string | null {
  if (id !== 'apple') return null;
  const fremd = geraete.filter((g) => g === 'android' || g === 'linux').map((g) => GERAET_NAME[g]);
  if (fremd.length) return `Läuft nicht auf ${fremd.join(' und ')}`;
  return geraete.some((g) => g === 'iphone' || g === 'mac') ? null : 'Braucht ein Gerät von Apple';
}

function punkt(id: ManagerId, w: Wunsch, geraete: readonly Geraet[]): number {
  const p = M[id].punkte[w];
  if (w !== 'einfach') return p;
  // „Schon dabei“ stimmt nur, wenn die Geräte dazu passen
  if (id === 'apple') return geraete.every((g) => g === 'iphone' || g === 'mac') ? 2 : 1;
  if (id === 'google') return geraete.every((g) => g === 'android') ? 2 : 1;
  return p;
}

export interface Grund {
  art: 'ja' | 'teils' | 'nein';
  text: string;
}

export function gruende(id: ManagerId, wuensche: readonly Wunsch[], geraete: readonly Geraet[]): Grund[] {
  return wuensche.map((w) => {
    const p = punkt(id, w, geraete);
    if (p === 2) return { art: 'ja', text: WUNSCH_TEXT[w].ja };
    if (p === 1) return { art: 'teils', text: M[id].teilweise?.[w] ?? 'Nur auf einem Teil Ihrer Geräte schon dabei' };
    return { art: 'nein', text: WUNSCH_TEXT[w].nein };
  });
}

/** Alle Manager, bester zuerst. Nicht passende stehen am Ende. */
export function rangliste(geraete: readonly Geraet[], wuensche: readonly Wunsch[]): ManagerId[] {
  const w: readonly Wunsch[] = wuensche.length ? wuensche : ['einfach', 'gratis'];
  const wertung = (id: ManagerId): number => {
    if (passtNicht(id, geraete)) return -100;
    // Unerfüllte Wünsche zählen gegen einen Manager, LastPass wird wegen des Diebstahls nie vorgeschlagen
    const summe = w.reduce((s, x) => s + [-2, 1, 2][punkt(id, x, geraete)]!, 0);
    return id === 'lastpass' ? summe - 50 : summe;
  };
  return [...MANAGER].sort((a, b) => wertung(b) - wertung(a) || MANAGER.indexOf(a) - MANAGER.indexOf(b));
}

const erweiterung = (n: string): string[] => [
  `Auf der Seite von ${n} die Erweiterung für Ihren Browser wählen und hinzufügen.`,
  'In der Erweiterung anmelden und sie oben im Browser anheften.',
  'Fragt der Browser künftig, ob er Passwörter speichern soll, lehnen Sie ab. Sonst liegen sie an zwei Orten.',
];

/** Geführte Einrichtung: Schritte für genau einen Manager auf genau einem Gerät. */
export function einrichtung(id: ManagerId, g: Geraet): string[] {
  const n = M[id].name;
  if (id === 'apple') {
    if (g === 'iphone')
      return [
        '„Einstellungen“ öffnen, oben auf Ihren Namen tippen, dann „iCloud“.',
        '„Passwörter“ antippen und das Synchronisieren für dieses Gerät einschalten.',
        'Zurück zu „Einstellungen“, „Allgemein“, „Autom. ausfüllen & Passwörter“. Dort das automatische Ausfüllen einschalten.',
        'Die App „Passwörter“ einmal öffnen. Fehlt sie, laden Sie sie aus dem App Store.',
      ];
    if (g === 'mac')
      return [
        '„Systemeinstellungen“ öffnen, auf Ihren Namen klicken, dann „iCloud“.',
        '„Passwörter“ wählen und „Diesen Mac synchronisieren“ einschalten.',
        'Unter „Allgemein“, „Autom. ausfüllen & Passwörter“ das automatische Ausfüllen einschalten.',
      ];
    return [
      '„iCloud für Windows“ aus dem Microsoft Store laden und mit Ihrem Apple-Konto anmelden.',
      'Dort „Passwörter“ einschalten.',
      'Die Erweiterung „iCloud-Passwörter“ in Chrome, Edge oder Firefox hinzufügen.',
    ];
  }
  if (id === 'google') {
    if (g === 'android')
      return [
        '„Einstellungen“ öffnen und oben nach „Passwortmanager“ suchen.',
        'Als Dienst für Passwörter „Google“ auswählen.',
        'Prüfen, ob dort Ihr eigenes Google-Konto steht.',
      ];
    if (g === 'iphone')
      return [
        'Chrome aus dem App Store laden und mit Ihrem Google-Konto anmelden.',
        '„Einstellungen“ öffnen, „Allgemein“, dann „Autom. ausfüllen & Passwörter“.',
        '„Chrome“ einschalten.',
      ];
    return [
      'Chrome öffnen. Fehlt es, laden Sie es nur von der Google-Seite unten.',
      'Oben rechts auf das Profilbild klicken und mit Ihrem Google-Konto anmelden.',
      'Drei Punkte, „Passwörter und Autofill“, dann „Google Passwortmanager“. Erscheint Ihre Liste, ist alles bereit.',
    ];
  }
  if (g === 'iphone')
    return [
      `${n} aus dem App Store laden. Achten Sie auf den genauen Namen des Anbieters.`,
      'Die App öffnen, anmelden und das Entsperren mit Gesicht oder Finger erlauben.',
      '„Einstellungen“ öffnen, „Allgemein“, dann „Autom. ausfüllen & Passwörter“.',
      `${n} einschalten und „Passwörter“ von Apple ausschalten, damit nur einer ausfüllt.`,
    ];
  if (g === 'android')
    return [
      `${n} aus dem Play Store laden. Achten Sie auf den genauen Namen des Anbieters.`,
      'Die App öffnen, anmelden und das Entsperren mit Finger oder Gesicht erlauben.',
      '„Einstellungen“ öffnen und oben nach „Autofill“ oder „Passwortmanager“ suchen.',
      `${n} als bevorzugten Dienst auswählen.`,
    ];
  if (id === 'lastpass' && g === 'linux') return ['LastPass bietet auf Linux keine eigene App, die wir bestätigen konnten. Nutzen Sie die Erweiterung im Browser.', ...erweiterung(n)];
  return [`${n} von der offiziellen Seite unten laden und installieren.`, 'Die App öffnen und anmelden.', ...erweiterung(n)];
}

export interface Quelle {
  id: string;
  name: string;
  /** null = es gibt keine Datei, die umziehen könnte */
  holen: string | null;
  gleich?: ManagerId;
}

export const QUELLEN: Quelle[] = [
  { id: 'chrome', name: 'Chrome', holen: 'In Chrome: drei Punkte, „Passwörter und Autofill“, „Google Passwortmanager“, „Einstellungen“. Bei „Passwörter exportieren“ auf „Datei herunterladen“ klicken.', gleich: 'google' },
  { id: 'apple', name: 'Apple', holen: 'Am Mac die App „Passwörter“ öffnen, dann oben „Ablage“ und „Alle Passwörter in eine Datei exportieren“.', gleich: 'apple' },
  { id: 'firefox', name: 'Firefox', holen: 'Im Menü „Passwörter“ öffnen, dann drei Punkte, dann „Passwörter exportieren“.' },
  { id: 'edge', name: 'Edge', holen: 'In den Einstellungen nach „Passwörter“ suchen, dort über die drei Punkte exportieren.' },
  { id: 'lastpass', name: 'LastPass', holen: 'Im LastPass-Tresor am Computer „Erweiterte Optionen“, „Tresor verwalten“, dann „Exportieren“. LastPass schickt vorher eine Mail zur Bestätigung.', gleich: 'lastpass' },
  { id: 'papier', name: 'Papier, Kopf', holen: null },
];

export const VIDEO = {
  url: 'https://www.youtube.com/watch?v=A6CVZjJ4ALo',
  titel: 'Mein Umzug auf einen neuen Passwort-Manager',
};
