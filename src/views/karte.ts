import { html, Sicher, type Ansicht } from '../ui.ts';
import { aendern, checkFertig, lesen, monat, type Etappe } from '../store.ts';
import { istInstalliert } from '../install.ts';

const STATIONEN: { id: Etappe; name: string; min: string; text: string }[] = [
  { id: 'updates', name: 'Updates', min: '5 Min.', text: 'Ihr Gerät hält sich danach selbst aktuell.' },
  { id: 'passwoerter', name: 'Passwörter', min: '45 Min.', text: 'Danach merken Sie sich nur noch ein einziges. Pausen sind jederzeit möglich.' },
  { id: 'mail', name: 'Mails', min: '10 Min.', text: 'Üben Sie an sieben Beispielen, bevor es ernst wird.' },
  { id: 'anruf', name: 'Anrufe', min: '5 Min.', text: 'Drei Probe-Anrufe, bei denen nichts passieren kann.' },
  { id: 'extra', name: 'Extra-Schutz', min: '15 Min.', text: '2-Faktor-Authentifizierung, Kopien und Bildschirmsperre.' },
];

const SEEKARTE = new Sicher(`<svg class="see" aria-hidden="true" viewBox="0 0 390 376" preserveAspectRatio="none">
<path d="M0 0H176C150 34 96 30 74 62C52 96 66 128 40 156C24 174 10 172 0 180Z" fill="#CBE1ED"/>
<path d="M390 160C352 176 344 214 356 246C366 276 330 300 290 306C250 312 236 344 232 376H390Z" fill="#CBE1ED"/>
<path d="M0 0H126C108 24 66 22 46 50C28 78 40 104 20 126C12 136 6 138 0 140Z" fill="#EFDDA6" stroke="#8A7434" stroke-width="1.5"/>
<path d="M390 204C376 216 374 232 380 250C388 282 356 318 312 324C280 328 268 348 264 376H390Z" fill="#EFDDA6" stroke="#8A7434" stroke-width="1.5"/>
<path d="M0 214C40 206 70 180 84 140C98 104 150 80 214 60" fill="none" stroke="#9DBFD1" stroke-width="1.2"/>
<path d="M190 376C196 330 226 296 272 284C316 272 326 250 318 214C310 176 340 146 390 128" fill="none" stroke="#9DBFD1" stroke-width="1.2"/>
<path d="M44 326C100 330 130 262 176 254C214 246 120 206 76 190C60 160 180 160 212 126C232 100 150 76 112 52" fill="none" stroke="#A01E63" stroke-width="2.5" stroke-dasharray="9 7"/>
</svg><svg class="rose" aria-hidden="true" viewBox="-34 -34 68 68"><g stroke="#14273A" stroke-width="1.5" fill="none"><circle r="24"/><path d="M0 -32V32M-32 0H32"/><path d="M0 -24L6 0L0 24L-6 0Z" fill="#14273A"/></g></svg>`);

const ZEICHEN = {
  an: new Sicher('<svg aria-hidden="true" viewBox="-26 -26 52 52"><circle r="24" fill="#F9CF4F"/><path d="M2 -2C10 -20 20 -26 27 -27C28 -19 20 -8 2 -2Z" fill="#A01E63"/><path d="M0 -11L2.8 -3.8L10.5 -3.4L4.5 1.5L6.5 9L0 4.7L-6.5 9L-4.5 1.5L-10.5 -3.4L-2.8 -3.8Z" fill="#14273A"/></svg>'),
  dran: new Sicher('<svg aria-hidden="true" viewBox="-26 -26 52 52"><circle r="18" fill="#FFFFFF" stroke="#A01E63" stroke-width="4"/><circle r="7" fill="#A01E63"/></svg>'),
  aus: new Sicher('<svg aria-hidden="true" viewBox="-26 -26 52 52"><circle r="13" fill="#FFFFFF" stroke="#14273A" stroke-width="2.5"/></svg>'),
};

export function karte(jetzt = new Date()): Ansicht {
  return {
    titel: 'Lotse',
    zeigen() {
      const d = lesen();
      const zahl = d.etappen.length;
      const naechste = STATIONEN.find((s) => !d.etappen.includes(s.id));
      const offen = zahl > 0 && !checkFertig(d, monat(jetzt));
      const begonnen = naechste?.id === 'passwoerter' && d.pw.schritt > 1;
      return html`<header class="kopf"><strong class="marke">Lotse</strong><a class="notruf" href="#/notfall">Notfall</a></header>
      <main class="karte">
        <div class="rand"><h1>${!naechste ? 'Alle fünf Leuchtfeuer brennen' : zahl === 0 ? 'Fünf Etappen bis zum sicheren Hafen' : zahl === 1 ? 'Ihr erstes Leuchtfeuer brennt' : `${zahl} von 5 Leuchtfeuern brennen`}</h1>
        <p>${naechste ? `Noch ${5 - zahl} ${5 - zahl === 1 ? 'Etappe' : 'Etappen'}, in Ihrem Tempo.` : 'Ihre Geräte sind gut geschützt.'}</p></div>
        ${!istInstalliert() && !d.hinweisZu
          ? html`<section class="hinweis"><p><strong>Am besten zuerst installieren.</strong> Dann liegt Lotse als App auf Ihrem Gerät und Ihr Fortschritt bleibt sicher erhalten.</p><div class="reihe"><a class="knopf haupt" href="#/installieren">So geht es</a><button type="button" class="knopf neben" data-a="hinweisZu">Nicht jetzt</button></div></section>`
          : null}
        <nav class="seekarte" aria-label="Ihre Etappen">${SEEKARTE}${STATIONEN.map((s) => {
          const an = d.etappen.includes(s.id);
          const dran = s === naechste;
          return html`<a class="station st-${s.id}" href="#/${s.id}">${an ? ZEICHEN.an : dran ? ZEICHEN.dran : ZEICHEN.aus}<span><strong>${s.name}</strong><small>${an ? 'Erledigt' : dran ? `Jetzt dran, ${s.min}` : s.min}</small></span></a>`;
        })}</nav>
        <section class="rand">
          ${naechste
            ? html`<p><strong>Als Nächstes: ${naechste.name}</strong><br>${naechste.text}</p><a class="knopf haupt" href="#/${naechste.id}">${begonnen ? `Weiter bei Schritt ${d.pw.schritt}` : 'Etappe beginnen'}</a>`
            : html`<p><strong>${offen ? 'Der Monats-Check ist dran' : 'Für diesen Monat ist alles erledigt'}</strong><br>${offen ? 'Fünf Minuten genügen, damit alles so bleibt.' : 'Bis zum nächsten Monat ist nichts zu tun.'}</p><a class="knopf ${offen ? 'haupt' : 'neben'}" href="#/monatscheck">Zum Monats-Check</a>`}
        </section>
        <nav class="fuss" aria-label="Weitere Seiten"><a href="#/monatscheck">Monats-Check${naechste && offen ? ' (offen)' : ''}</a><a href="#/gemeinsam">Gemeinsam einrichten</a><a href="#/notfallblatt">Notfallblatt</a><a href="#/vertrauensperson">Vertrauensperson</a><a href="#/versprechen">Was Lotse nie sieht</a><a href="#/installieren">Als App installieren</a><a href="#/impressum">Impressum</a><a href="#/datenschutz">Datenschutz</a></nav>
      </main>`;
    },
    aktionen: { hinweisZu: () => aendern((d) => void (d.hinweisZu = true)) },
  };
}
