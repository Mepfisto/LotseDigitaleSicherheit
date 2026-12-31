import { html, kopf, schritte, type Ansicht } from '../ui.ts';

/** Für Angehörige und Freunde, die beim Einrichten helfen. */
export function gemeinsam(): Ansicht {
  return {
    titel: 'Gemeinsam einrichten',
    zeigen: () => html`${kopf()}<main><h1>Sie helfen jemandem? Danke!</h1>
      <p>Zu zweit geht vieles leichter. Diese fünf Regeln sorgen dafür, dass die Sicherheit bei der Person bleibt, der das Gerät gehört.</p>
      ${schritte(['Nebeneinander sitzen, nicht aus der Ferne steuern. Sonst wirkt der nächste Betrüger mit Fernzugriff ganz normal.', 'Die andere Person tippt selbst. Sie zeigen nur, wohin.', 'Beim Masterpasswort und bei PINs wegschauen.', 'Nichts mitnehmen: kein Foto, keinen Zettel, kein Passwort im eigenen Handy.', 'Eine Etappe pro Treffen genügt. Lotse merkt sich, wo Sie waren.'])}
      <h2>Das legen Sie bereit</h2>
      <ul class="striche"><li>Handy, Computer und Ladekabel</li><li>Zugang zum E-Mail-Konto</li><li>Würfel, Papier und Stift für das Masterpasswort</li><li>Einen Umschlag für die <a href="#/vertrauensperson">Vertrauensperson</a></li></ul>
      <h2>So bleibt es angenehm</h2>
      <p>Lassen Sie sich nach jedem Schritt erzählen, was gerade passiert ist. „Das ist doch einfach“ hilft niemandem, „Lassen Sie sich Zeit“ schon.</p>
      <p class="wichtig"><strong>Für später verabreden:</strong> Hilfe am Telefon gibt es nur, wenn die Person selbst angerufen hat, unter der Nummer, die sie schon kennt.</p>
      <div class="unten"><a class="knopf haupt" href="#/">Zur Karte und loslegen</a></div></main>`,
  };
}
