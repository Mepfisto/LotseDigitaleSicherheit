import { html, knopf, kopf, schritte, type Ansicht } from '../ui.ts';
import { loeschen } from '../store.ts';
import type { Kontakt } from '../krypto.ts';
import { installieren as jetztInstallieren, istInstalliert, kannInstallieren, system } from '../install.ts';

export function versprechen(): Ansicht {
  let stand: 'da' | 'frage' | 'weg' = 'da';
  return {
    titel: 'Was Lotse nie sieht',
    zeigen: () => html`<div class="versprechen"><a href="#/">Zur Karte</a><h1>Lotse zeigt den Weg. Am Steuer sind Sie.</h1><p>Diese App kann nichts an Ihrem Gerät lesen oder verändern. Sie erklärt, Sie entscheiden.</p></div>
      <main><h2>Das bekommt Lotse nie</h2><ul class="striche"><li>Passwörter, PINs und TANs</li><li>Mails, Fotos, Dateien und Kontakte</li><li>Zugriff auf Bank oder Passwortmanager</li></ul>
      <h2>Das merkt sich Lotse</h2><p>Ihre erledigten Etappen und Haken, Ihre Geräteart, den gewählten Passwortmanager, den Erinnerungstag und die Schriftgröße. Das bleibt auf diesem Gerät, ohne Konto und ohne Anmeldung.</p>
      <p class="gelb"><strong>Fragt jemand im Namen von Lotse nach einem Ihrer Passwörter, ist es Betrug.</strong></p>
      <div class="unten">${stand === 'weg'
        ? html`<p role="status"><strong>Ihr Fortschritt ist gelöscht.</strong></p>`
        : stand === 'frage'
          ? html`<p><strong>Wirklich alles löschen?</strong> Alle Leuchtfeuer gehen aus. Das lässt sich nicht rückgängig machen.</p>${knopf('ja', 'Ja, löschen', 'rot')}${knopf('nein', 'Behalten', 'neben')}`
          : knopf('frage', 'Meinen Fortschritt löschen', 'neben')}</div></main>`,
    aktionen: {
      frage: () => void (stand = 'frage'),
      nein: () => void (stand = 'da'),
      ja: () => {
        loeschen();
        stand = 'weg';
      },
    },
  };
}

const WEGE: Record<ReturnType<typeof system>, { name: string; s: string[]; hinweis?: string }> = {
  ios: { name: 'iPhone oder iPad', s: ['Diese Seite in Safari öffnen.', 'Auf das Teilen-Zeichen tippen: ein Quadrat mit Pfeil nach oben. Fehlt es, tippen Sie zuerst auf die drei Punkte.', 'Nach unten wischen und „Zum Home-Bildschirm“ wählen.', '„Hinzufügen“ antippen. Lotse künftig über das neue Zeichen öffnen.'], hinweis: 'Machen Sie das vor der ersten Etappe. Die installierte App hat einen eigenen Speicher, Fortschritt aus Safari wandert nicht mit.' },
  android: { name: 'Android', s: ['Diese Seite in Chrome öffnen.', 'Oben rechts auf die drei Punkte tippen.', '„Zum Startbildschirm hinzufügen“ oder „App installieren“ wählen.'] },
  mac: { name: 'Mac', s: ['Diese Seite in Safari öffnen.', 'Oben im Menü „Ablage“ wählen, dann „Zum Dock hinzufügen“.', 'In Chrome oder Edge stattdessen auf das Installieren-Zeichen rechts in der Adresszeile klicken.'], hinweis: 'Machen Sie das vor der ersten Etappe. In Safari hat die installierte App einen eigenen Speicher.' },
  andere: { name: 'Computer', s: ['Diese Seite in Chrome oder Edge öffnen.', 'Rechts in der Adresszeile auf das Installieren-Zeichen klicken.', 'Mit „Installieren“ bestätigen.'], hinweis: 'In Firefox geht das je nach Version nicht. Lotse läuft dort auch als normale Seite.' },
};

export function installieren(): Ansicht {
  return {
    titel: 'Als App installieren',
    zeigen() {
      const w = WEGE[system()];
      return html`${kopf()}<main><h1>Lotse als App</h1>${istInstalliert()
        ? html`<p>Lotse ist auf diesem Gerät schon installiert. Hier ist nichts weiter zu tun.</p>`
        : html`<p>So liegt Lotse griffbereit auf Ihrem Gerät und funktioniert auch ohne Internet.</p>
          ${kannInstallieren() ? knopf('los', 'Jetzt installieren') : null}<h2>${w.name}</h2>${schritte(w.s)}${w.hinweis ? html`<p class="kasten">${w.hinweis}</p>` : null}`}
      <div class="unten"><a class="knopf neben" href="#/">Zurück zur Karte</a></div></main>`;
    },
    aktionen: { los: async () => void (await jetztInstallieren()) },
  };
}

const LUECKE: Kontakt = { name: '[BITTE AUSFÜLLEN: Name]', anschrift: '[BITTE AUSFÜLLEN: Anschrift]', email: '[BITTE AUSFÜLLEN: E-Mail]' };

const adresse = (k: Kontakt) => html`<p class="adresse">${k.name}\n${k.anschrift}</p><p>E-Mail: ${k.email}</p>`;

export function impressum(kontakt: Kontakt | null): Ansicht {
  return {
    titel: 'Impressum',
    zeigen: () => html`${kopf()}<main><h1>Impressum</h1><h2>Verantwortlich für diese Seite</h2>${adresse(kontakt ?? LUECKE)}
      <h2>Hinweis zu den Anleitungen</h2><p>Lotse ist ein privates Projekt und mit keinem der genannten Hersteller verbunden. Menüs ändern sich, deshalb kann eine Anleitung einmal nicht genau passen. Vorschläge ersetzen keine persönliche Beratung.</p>
      <p>Schrift: Atkinson Hyperlegible Next, Braille Institute, SIL Open Font License.</p></main>`,
  };
}

export function datenschutz(kontakt: Kontakt | null): Ansicht {
  return {
    titel: 'Datenschutz',
    zeigen: () => html`${kopf()}<main><h1>Datenschutz</h1>
      <h2>Verantwortlich</h2>${adresse(kontakt ?? LUECKE)}
      <h2>Was auf Ihrem Gerät bleibt</h2><p>Lotse speichert im Browser: erledigte Etappen und Haken, Geräteart, Ihre Wünsche und den gewählten Passwortmanager, den Erinnerungstag und die Schriftgröße. Nichts davon wird übertragen. Sie löschen es unter „Was Lotse nie sieht“.</p><p>In der Testphase kommt ein Schlüssel hinzu, der dieses Gerät als freigeschaltet merkt, wenn Sie das wünschen. Der Zugangscode wird nur auf dem Gerät geprüft und nicht gespeichert.</p>
      <h2>Aufruf der Seite</h2><p>Die Seite liegt bei GitHub Pages (GitHub Inc., USA). Beim Abruf verarbeitet GitHub technische Daten, darunter Ihre IP-Adresse. Einzelheiten stehen in der Datenschutzerklärung von GitHub.</p>
      <h2>Was es hier nicht gibt</h2><p>Keine Nutzerkonten, keine Werbung, keine Statistik, keine Cookies und keine Inhalte von fremden Servern.</p>
      <h2>Vorlesen</h2><p>Lotse nutzt nur Stimmen, die nach Angabe des Browsers auf Ihrem Gerät selbst sprechen. Der Text wird dafür nicht verschickt.</p>
      <h2>Links und Kalender</h2><p>Links führen zu anderen Anbietern, etwa YouTube, Google oder den Herstellern der Passwortmanager. Erst beim Antippen erfahren diese von Ihrem Besuch. Der Link zum Google Kalender enthält nur den Termin, keine Angaben über Sie.</p>
      <h2>Ihre Rechte</h2><p>Sie können Auskunft, Berichtigung, Löschung und Einschränkung verlangen, der Verarbeitung widersprechen und sich bei einer Datenschutzaufsicht beschweren.</p></main>`,
  };
}
