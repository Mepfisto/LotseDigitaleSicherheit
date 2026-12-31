import { abschluss, ansage, extern, haken, html, knopf, kopf, schritte, wahl, type Ansicht, type Sicher } from '../ui.ts';
import { aendern, anzuenden, GERAETE, lesen, PW_SCHRITTE, umschalten, WUENSCHE, type Geraet, type ManagerId, type Wunsch } from '../store.ts';
import { einrichtung, GERAET_NAME, gruende, M, passtNicht, QUELLEN, rangliste, VIDEO, WUNSCH_TEXT } from '../content/manager.ts';

const RAEUME = [
  ['Wohnungstür', 'Giraffe', 'Eine Giraffe steckt ihren Kopf durch die Tür.'],
  ['Flur', 'Kaktus', 'Der gesamte Boden ist voller Kakteen.'],
  ['Badezimmer', 'Uboot', 'In der Badewanne schwimmt ein Uboot.'],
  ['Küche', 'Kerze', 'Im Kühlschrank brennt eine riesige Kerze.'],
  ['Wohnzimmer', 'Pinguin', 'Ein Pinguin sitzt auf dem Sofa.'],
  ['Schlafzimmer', 'Klavier', 'Auf dem Bett steht ein Klavier.'],
] as const;

const GRUND_WORT = { ja: 'Passt', teils: 'Teilweise', nein: 'Passt nicht' } as const;

export function passwoerter(): Ansicht {
  let tab = 0;
  let raum = 0;
  let verdeckt = false;
  let alle = false;
  let geraet: Geraet | null = null;
  let quelle = 'chrome';
  let fertig = false;
  let zeigeFehlende = false; // gilt nur für das nächste Zeichnen

  const pw = () => lesen().pw;
  const mgr = () => M[pw().manager ?? 'proton'];
  const aktGeraet = (): Geraet => (geraet && pw().geraete.includes(geraet) ? geraet : pw().geraete[0]!);
  const hat = (h: string): boolean => pw().haken.includes(h);

  // Kennungen der Haken. Ein anderer Manager oder eine andere Quelle hat eigene Haken.
  const einrichtIds = (g: Geraet): string[] => einrichtung(mgr().id, g).map((_, i) => `e-${mgr().id}-${g}-${i}`);
  const kontoId = () => `k-${mgr().id}`;
  const umzug = (): string[] => {
    const q = QUELLEN.find((x) => x.id === quelle)!;
    if (!q.holen) return ['Mit dem E-Mail-Konto anfangen: anmelden und das Passwort im Manager speichern lassen.', 'Bei jeder weiteren Anmeldung ebenso. So füllt sich der Tresor von allein.', 'Alte Zettel mit Passwörtern vernichten, wenn alles klappt.'];
    if (q.gleich === mgr().id) return ['Ihre Passwörter liegen schon am richtigen Ort. Öffnen Sie die Liste und sehen Sie kurz nach.'];
    return [q.holen, mgr().import, 'Mit zwei Konten anmelden und prüfen, ob das Ausfüllen klappt.', 'Die Datei löschen, auch aus dem Papierkorb. In ihr steht alles offen lesbar.'];
  };
  const umzugIds = () => umzug().map((_, i) => `u-${quelle}-${mgr().id}-${i}`);

  const alleHaken = (): string[] =>
    pw().schritt === 5 ? [kontoId(), ...pw().geraete.flatMap(einrichtIds)] : pw().schritt === 6 ? umzugIds() : [];
  const kasten = (h: string, text: string): Sicher => haken(`haken:${h}`, hat(h), html`${text}`, zeigeFehlende && !hat(h));

  const sperre = (): string | null => {
    const p = pw();
    if (p.schritt === 1 && !p.geraete.length) return 'Erst ein Gerät wählen';
    if (!alleHaken().every(hat)) return 'Erst alles abhaken';
    return null;
  };

  const s1 = () => html`
    <h1>Ein Tresor für alle Passwörter</h1>
    <p>Ein Passwortmanager merkt sich jedes Passwort und füllt es für Sie aus. Lotse hilft bei der Auswahl.</p>
    <h2>Welche Geräte nutzen Sie?</h2>
    <p>Mehrere sind möglich.</p>
    <div class="stapel">${GERAETE.map((g) => wahl(`geraet:${g}`, GERAET_NAME[g], pw().geraete.includes(g)))}</div>`;

  const s2 = () => html`
    <h1>Was ist Ihnen wichtig?</h1>
    <p>Tippen Sie an, was zählt. Nichts gewählt? Dann schlägt Lotse den einfachsten Weg vor.</p>
    <div class="stapel">${WUENSCHE.map((w) => wahl(`wunsch:${w}`, WUNSCH_TEXT[w].frage, pw().wuensche.includes(w)))}</div>`;

  const s3 = () => {
    const { geraete, wuensche } = pw();
    const rang = rangliste(geraete, wuensche);
    const m = mgr();
    const erster = m.id === rang[0];
    return html`
    <h1>${erster ? 'Unser Vorschlag' : 'Ihre Wahl'}: ${m.name}</h1>
    <p>${m.kurz}.</p>
    ${wuensche.length ? html`<ul class="gruende">${gruende(m.id, wuensche, geraete).map((g) => html`<li class="${g.art}"><strong>${GRUND_WORT[g.art]}:</strong> ${g.text}</li>`)}</ul>` : null}
    <p class="kasten"><strong>Gut zu wissen:</strong> ${m.hinweis}</p>
    ${knopf('alle', alle ? 'Andere ausblenden' : 'Alle sechs ansehen', 'neben')}
    ${alle
      ? html`<div class="stapel">${rang.map((id) => {
          const grund = passtNicht(id, geraete);
          return grund
            ? html`<div class="wahl gesperrt"><strong>${M[id].name}</strong><small>${grund}</small></div>`
            : wahl(`manager:${id}`, html`<strong>${M[id].name}</strong><small>${M[id].kurz}</small>`, id === m.id);
        })}</div>`
      : null}
    <h2>Lieber erst zusehen?</h2>
    <p>c’t 3003 zeigt in 18 Minuten Auswahl, Einrichtung und Umzug. Die Empfehlung dort kann von dieser abweichen.</p>
    ${extern(VIDEO.url, `Video: ${VIDEO.titel}`)}`;
  };

  const s4 = () => html`
    <div class="reiter" role="group" aria-label="Drei Methoden für das Masterpasswort">${['Würfeln', 'Geschichte', 'Rundgang'].map((n, i) => wahl(`tab:${i}`, n, i === tab))}</div>
    ${[wuerfeln, geschichte, rundgang][tab]!()}`;

  const wuerfeln = () => html`
    <h1>Sechs Wörter würfeln</h1>
    <p>${mgr().masterZweck}</p>
    <div class="beispiel"><small>Beispiel, bitte nicht übernehmen</small><p>Giraffe-Kaktus-Uboot-<br>Kerze-Pinguin-Klavier</p></div>
    <h2>So geht Diceware</h2>
    <ol class="liste"><li>${extern('https://theworld.com/~reinhold/diceware_german.txt', 'Deutsche Diceware-Liste öffnen')}</li><li><strong>Mit echten Würfeln</strong> fünfmal würfeln, nicht per App. Die fünf Zahlen führen zum Wort in der Liste.</li><li>Sechsmal wiederholen, Wörter mit Bindestrich verbinden. Nur ein Zeichen oder eine Zahl? Neu würfeln.</li></ol>
    <p class="wichtig"><strong>Hier gibt es bewusst kein Eingabefeld.</strong> Ihre Wörter gehören auf Papier.</p>`;

  const w = (t: string) => html`<strong class="${verdeckt ? 'wort verdeckt' : 'wort'}">${verdeckt ? html`<span class="nur-vorlesen">verdecktes Wort</span><span aria-hidden="true">${'\u2007'.repeat(t.length)}</span>` : t}</strong>`;
  const geschichte = () => html`
    <h1>Eine absurde Geschichte</h1>
    <p>Machen Sie aus Ihren sechs Wörtern eine Szene und stellen Sie sie sich bildlich vor.</p>
    <p class="szene">Eine ${w('Giraffe')} sitzt auf einem ${w('Kaktus')} und steuert ein ${w('Uboot')}. Mit einer ${w('Kerze')} beleuchtet sie einen ${w('Pinguin')}, der auf einem ${w('Klavier')} spielt.</p>
    ${knopf('verdecken', verdeckt ? 'Wörter wieder zeigen' : 'Selbst testen: Wörter verdecken', 'neben')}
    <p>Je absurder, gefühlvoller und ungewöhnlicher die Szene, desto leichter bleibt sie meist hängen.</p>`;

  const rundgang = () => html`
    <h1>Der Gedächtnispalast</h1>
    <p>Gehen Sie in Gedanken durch Ihre Wohnung. Jedes Wort bekommt einen festen Ort, so stimmt auch die Reihenfolge.</p>
    <div class="wohnung">${RAEUME.map(([ort, wort], i) => html`<button type="button" class="raum r${i}" data-a="raum:${i}" aria-pressed="${i === raum ? 'true' : 'false'}"><b>${i + 1}</b><span><small>${ort}</small><strong>${wort}</strong></span></button>`)}</div>
    <p class="raumbild">${RAEUME[raum]![2]}</p>
    ${knopf('weiterraum', raum === 5 ? 'Rundgang wiederholen' : `Weiter zu Ort ${raum + 2}: ${RAEUME[raum + 1]![0]}`, 'neben')}
    <p><strong>Zur Sicherheit:</strong> Legen Sie den Zettel mit den Wörtern zu Ihren wichtigen Unterlagen.</p>`;

  const s5 = () => {
    const g = aktGeraet();
    const m = mgr();
    return html`
    <h1>${m.name} einrichten</h1>
    <h2>Zuerst das Konto</h2>
    ${kasten(kontoId(), m.konto)}
    ${extern(m.laden, m.id === 'apple' ? 'Anleitung bei Apple' : `${m.name}: offizielle Seite`)}
    <h2>Dann jedes Gerät</h2>
    <div class="reiter viele" role="group" aria-label="Gerät wählen">${pw().geraete.map((x) => wahl(`ansehen:${x}`, html`${GERAET_NAME[x]}${einrichtIds(x).every(hat) ? html`<small>Erledigt</small>` : null}`, x === g))}</div>
    <div>${einrichtung(m.id, g).map((t, i) => kasten(einrichtIds(g)[i]!, t))}</div>
    <p class="wichtig"><strong>Nie über Werbung oder Mail-Links laden.</strong> Nur aus dem App Store, dem Play Store oder von der Seite oben.</p>`;
  };

  const s6 = () => html`
    <h1>Alte Passwörter umziehen</h1>
    <p>Am Computer geht es am leichtesten. Wo sind Ihre Passwörter heute?</p>
    <div class="reiter viele" role="group" aria-label="Bisheriger Ort">${QUELLEN.map((q) => wahl(`quelle:${q.id}`, q.name, q.id === quelle))}</div>
    <div>${umzug().map((t, i) => kasten(umzugIds()[i]!, t))}</div>`;

  const s7 = () => html`
    <h1>Doppelte Passwörter finden</h1>
    <p>Wird ein Shop gehackt, probieren Diebe dasselbe Passwort überall aus. Ihr Passwortmanager zeigt, was mehrfach vorkommt.</p>
    <p class="kasten">In ${mgr().name} finden Sie das unter ${mgr().pruefOrt}.</p>
    <h2>In dieser Reihenfolge ändern</h2>
    <ol class="liste"><li>E-Mail-Konto</li><li>Bank und Bezahldienste</li><li>Shops mit hinterlegter Karte</li><li>Alles andere nach und nach</li></ol>
    <h2>Kostet die Prüfung extra?</h2>
    <p>${mgr().pruefKosten}</p>`;

  const s8 = () => html`
    <h1>Ist etwas von Ihnen im Umlauf?</h1>
    <p>Bei Einbrüchen in Firmen werden Zugangsdaten gestohlen. So erfahren Sie, ob Ihre dabei sind.</p>
    ${schritte(['Eine der beiden Seiten öffnen. Am besten nacheinander beide, denn jede kennt andere Fälle.', 'Nur Ihre Mail-Adresse eintragen, nie ein Passwort.', 'Das Ergebnis ansehen.'])}
    <h2>Identity Leak Checker</h2>
    <p>Vom Hasso-Plattner-Institut, auf Deutsch. Das Ergebnis kommt per Mail.</p>
    ${extern('https://ilc.hpi.de/', 'Identity Leak Checker öffnen')}
    <h2>Have I Been Pwned</h2>
    <p>Auf Englisch. Das Ergebnis steht direkt auf der Seite: „Good news“ heißt nichts gefunden, „pwned“ heißt Treffer.</p>
    ${extern('https://haveibeenpwned.com/', 'Have I Been Pwned öffnen')}
    <div class="kasten"><h2>Treffer? Ruhig bleiben.</h2><p>Das ist häufig und lässt sich beheben: Passwort bei diesem Dienst ändern, und überall, wo Sie dasselbe benutzt haben.</p></div>`;

  const weiterText = (): string => {
    const s = pw().schritt;
    if (s === 2) return 'Vorschlag zeigen';
    if (s === 3) return `Mit ${mgr().name} weiter`;
    if (s === 4) return ['Zur Geschichte', 'Zum Rundgang', 'Kann ich mir merken'][tab]!;
    return s === PW_SCHRITTE ? 'Etappe abschließen' : 'Weiter';
  };

  const zeigen = (): Sicher => {
    if (fertig)
      return abschluss(
        'Passwörter',
        html`<p>Das war die längste Etappe. Ab jetzt brauchen Sie nur noch Ihr Masterpasswort.</p>
        <p><strong>Nebeneffekt:</strong> Auf einer gefälschten Seite füllt der Passwortmanager nichts aus. Bleibt das Feld leer, schauen Sie genau hin.</p>
        <p><strong>Noch ein Gedanke:</strong> Wer kommt an Ihre Passwörter, wenn Sie krank sind oder das Masterpasswort vergessen?</p>`,
        html`<a class="knopf neben" href="#/vertrauensperson">Vertrauensperson festlegen</a>`,
      );
    const s = pw().schritt;
    const zu = sperre();
    const hakenFehlen = s === 5 || s === 6; // Knopf bleibt antippbar und zeigt, was fehlt
    const seite = html`${kopf()}
      <div class="fortschritt"><div aria-hidden="true">${Array.from({ length: PW_SCHRITTE }, (_, i) => html`<span class="${i < s ? 'voll' : ''}"></span>`)}</div>Passwörter, Schritt ${s} von ${PW_SCHRITTE}</div>
      <main>${[s1, s2, s3, s4, s5, s6, s7, s8][s - 1]!()}
      <div class="unten reihe">${s > 1 ? knopf('zurueck', 'Zurück', 'neben') : null}${knopf('weiter', zu ?? weiterText(), zu ? 'haupt zu' : 'haupt', !!zu && !hakenFehlen)}</div>
      ${s > 1 ? html`<p class="klein">Pause? Lotse merkt sich, wo Sie waren.</p>` : null}</main>`;
    zeigeFehlende = false;
    return seite;
  };

  const setze = (n: number) => aendern((d) => void (d.pw.schritt = n));
  /** Neuer Vorschlag, sobald sich Geräte oder Wünsche ändern */
  const vorschlagen = () => aendern((d) => void (d.pw.manager = rangliste(d.pw.geraete, d.pw.wuensche)[0]!));

  return {
    titel: 'Passwörter',
    zeigen,
    aktionen: {
      geraet: (g) => {
        aendern((d) => {
          d.pw.geraete = GERAETE.filter((x) => umschalten(d.pw.geraete, g as Geraet).includes(x));
          d.pw.manager = null;
        });
      },
      wunsch: (x) => {
        aendern((d) => {
          d.pw.wuensche = umschalten(d.pw.wuensche, x as Wunsch);
          d.pw.manager = null;
        });
      },
      alle: () => void (alle = !alle),
      manager: (id) => {
        aendern((d) => void (d.pw.manager = id as ManagerId));
        alle = false;
        return 'oben';
      },
      tab: (i) => void (tab = Number(i)),
      verdecken: () => void (verdeckt = !verdeckt),
      raum: (i) => {
        raum = Number(i);
        ansage(RAEUME[raum]![2]);
      },
      weiterraum: () => {
        raum = (raum + 1) % RAEUME.length;
        ansage(RAEUME[raum]![2]);
      },
      ansehen: (g) => void (geraet = g as Geraet),
      quelle: (q) => void (quelle = q),
      haken: (h) => aendern((d) => void (d.pw.haken = umschalten(d.pw.haken, h))),
      zurueck: () => {
        if (pw().schritt === 4 && tab > 0) tab -= 1;
        else setze(pw().schritt - 1);
        return 'oben';
      },
      weiter: () => {
        const s = pw().schritt;
        if (sperre()) {
          const offen = alleHaken().filter((h) => !hat(h));
          if (!offen.length) return;
          // Fehlt nur noch etwas bei einem anderen Gerät, dorthin wechseln
          if (s === 5 && !offen.includes(kontoId()) && einrichtIds(aktGeraet()).every(hat))
            geraet = pw().geraete.find((g) => !einrichtIds(g).every(hat)) ?? geraet;
          zeigeFehlende = true;
          ansage(offen.length === 1 ? 'Ein Kästchen fehlt noch.' : `${offen.length} Kästchen fehlen noch.`);
          return 'fehlt';
        }
        if (s === 4 && tab < 2) {
          tab += 1;
          return 'oben';
        }
        if (s === 2 && !pw().manager) vorschlagen();
        if (s === PW_SCHRITTE) {
          anzuenden('passwoerter');
          setze(1);
          fertig = true;
        } else setze(s + 1);
        return 'oben';
      },
    },
  };
}
