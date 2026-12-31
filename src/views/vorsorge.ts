import { extern, html, knopf, kopf, schritte, type Ansicht } from '../ui.ts';
import { lesen, type ManagerId } from '../store.ts';
import { M } from '../content/manager.ts';

/** Ausdruck mit leeren Zeilen. Ausgefüllt wird nur auf Papier, deshalb gibt es keine Eingabefelder. */
export function notfallblatt(): Ansicht {
  const zeile = (t: string) => html`<dt>${t}</dt><dd></dd>`;
  return {
    titel: 'Notfallblatt',
    zeigen: () => html`${kopf()}<main>
      <p class="nicht-drucken">Einmal ausdrucken, von Hand ausfüllen und neben das Telefon hängen. Es hilft auch, wenn das Handy gesperrt oder weg ist.</p>
      <article class="blatt"><h1>Mein Notfallblatt</h1>
        <h2>Zuerst</h2>${schritte(['Durchatmen. Bei einem Anruf nichts sagen und auflegen.', 'Bankdaten oder TAN genannt? Sofort 116 116 anrufen und sperren lassen.', 'Passwort verraten? An einem sicheren Gerät ändern, E-Mail zuerst.', 'Gerät verdächtig? WLAN ausschalten oder Kabel ziehen.', 'Vertrauensperson anrufen, danach Anzeige erstatten.'])}
        <h2>Wichtige Nummern</h2><ul class="nummern"><li><strong>116 116</strong>Karten und Online-Banking sperren</li><li><strong>+49 116 116</strong>Sperren aus dem Ausland</li><li><strong>110</strong>Polizei</li></ul>
        <h2>Von Hand eintragen</h2><dl>${zeile('Meine Bank, Nummer von der Karte')}${zeile('Meine Vertrauensperson, Name')}${zeile('Meine Vertrauensperson, Telefon')}${zeile('Mein Mobilfunkanbieter, Telefon')}</dl>
        <p class="wichtig"><strong>Hier nie Passwörter, PINs oder Codes eintragen.</strong> Das Blatt hängt offen.</p>
      </article>
      <div class="unten nicht-drucken">${knopf('drucken', 'Ausdrucken')}<p class="klein">Kein Drucker oder kein Druckfenster? Schreiben Sie die Angaben auf ein Blatt Papier.</p><a class="knopf neben" href="#/vertrauensperson">Vertrauensperson festlegen</a></div></main>`,
    aktionen: { drucken: () => window.print() },
  };
}

/** Was der gewählte Passwortmanager zusätzlich bietet. Ohne Eintrag war nichts beim Anbieter zu bestätigen. */
const ZUSATZ: Partial<Record<ManagerId, { text: string; url: string; link: string }>> = {
  proton: { text: 'Proton bietet einen Notfallzugriff mit Wartezeit. Ihn gibt es nur in der Bezahlversion, und Ihre Vertrauensperson braucht selbst ein Konto bei Proton.', url: 'https://proton.me/support/emergency-access', link: 'Notfallzugriff bei Proton (englisch)' },
  bitwarden: { text: 'Bitwarden bietet einen Notfallzugriff mit Wartezeit. Sie brauchen dafür die Bezahlversion, Ihrer Vertrauensperson genügt ein kostenloses Konto.', url: 'https://bitwarden.com/help/emergency-access/', link: 'Notfallzugriff bei Bitwarden (englisch)' },
  onepassword: { text: 'Bei 1Password gehört das „Emergency Kit“ in den Umschlag. Das Masterpasswort allein genügt nicht, der geheime Schlüssel darauf ist ebenfalls nötig.', url: 'https://support.1password.com/emergency-kit/', link: 'Emergency Kit bei 1Password (englisch)' },
  apple: { text: 'Apples Nachlasskontakt erhält nach Ihrem Tod Fotos und Dateien, aber ausdrücklich keine Passwörter. Der Umschlag bleibt also nötig.', url: 'https://support.apple.com/de-de/102631', link: 'Nachlasskontakt bei Apple' },
  google: { text: 'Googles Kontoinaktivität-Manager gibt ausgewählte Daten weiter, wenn Sie Ihr Konto lange nicht nutzen. Verlassen Sie sich für Passwörter auf den Umschlag.', url: 'https://support.google.com/accounts/answer/3036546?hl=de', link: 'Kontoinaktivität-Manager bei Google' },
};

export function vertrauensperson(): Ansicht {
  return {
    titel: 'Vertrauensperson',
    zeigen() {
      const id = lesen().pw.manager;
      const z = id ? ZUSATZ[id] : undefined;
      return html`${kopf()}<main><h1>Wer hilft, wenn Sie nicht können?</h1>
      <p>Masterpasswort vergessen, Unfall, Krankheit: Dann soll ein Mensch, dem Sie voll vertrauen, an das Nötigste kommen. Am einfachsten geht das mit einem Umschlag.</p>
      <h2>Der versiegelte Umschlag</h2>
      ${schritte(['Masterpasswort, Gerätecode und Ersatzcodes von Hand auf ein Blatt schreiben. Dazu, welchen Passwortmanager Sie nutzen.', 'Das Blatt in einen Umschlag legen, zukleben und über der Klebestelle unterschreiben.', 'Zu Hause sicher verwahren, am besten verschlossen.', 'Ihrer Vertrauensperson nur sagen, wo der Umschlag liegt.', 'Einmal im Jahr nachsehen. Ist er geöffnet, sofort das Masterpasswort ändern.'])}
      <p class="wichtig"><strong>Nie als Foto, Mail oder Nachricht verschicken.</strong> Bittet jemand am Telefon darum, legen Sie auf, auch wenn die Stimme vertraut klingt.</p>
      ${z && id ? html`<h2>Zusätzlich bei ${M[id].name}</h2><p>${z.text}</p>${extern(z.url, z.link)}` : null}
      <p class="kasten"><strong>Bank und Behörden</strong> verlangen eine Vollmacht. Der Umschlag ersetzt sie nicht.</p>
      <div class="unten"><a class="knopf neben" href="#/notfallblatt">Notfallblatt ausdrucken</a><a class="knopf haupt" href="#/">Zurück zur Karte</a></div></main>`;
    },
  };
}
