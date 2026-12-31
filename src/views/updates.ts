import { abschluss, html, knopf, kopf, schritte, type Ansicht } from '../ui.ts';
import { anzuenden } from '../store.ts';

const S = {
  windows: { name: 'Windows', hint: 'PC oder Laptop', label: 'Neueste Updates erhalten, sobald sie verfügbar sind', steps: ['Unten auf das Windows-Zeichen klicken, dann auf „Einstellungen“.', 'Links „Windows Update“ wählen.', 'Steht dort „Updates fortsetzen“? Dann darauf klicken. Windows aktualisiert sich sonst nicht.', 'Den Schalter für die neuesten Updates auf „Ein“ stellen.'], tip: 'Noch Windows 10? Der normale Support endete im Oktober 2025. Wer sich für das Programm „ESU“ registriert, bekommt Sicherheitsupdates bis zum 12. Oktober 2027. Planen Sie bis dahin den Umstieg.' },
  mac: { name: 'Mac', hint: 'MacBook, iMac, Mac mini', label: 'macOS-Updates installieren', steps: ['Oben links auf das Apfel-Zeichen klicken, dann „Systemeinstellungen“.', '„Allgemein“ wählen, dann „Softwareupdate“.', 'Neben „Automatische Updates“ auf das kleine i klicken.', 'Alle Schalter einschalten und „Fertig“ klicken.'], tip: 'Ein MacBook lädt Updates nur, wenn es am Strom hängt.' },
  iphone: { name: 'iPhone oder iPad', hint: 'Geräte von Apple', label: 'Automatische Installation', steps: ['„Einstellungen“ öffnen (das Zahnrad).', '„Allgemein“ antippen, dann „Softwareupdate“.', '„Automatische Updates“ antippen.', '„Automatische Installation“ einschalten, dazu weiter unten die Systemdateien.'], tip: 'Das Update läuft meist nachts, wenn das Gerät lädt und im WLAN ist.' },
  android: { name: 'Android', hint: 'Samsung, Google, Xiaomi und andere', label: 'Automatisch über WLAN laden', steps: ['„Einstellungen“ öffnen (das Zahnrad).', '„Softwareupdate“ suchen, manchmal unter „System“.', 'Nach neuen Updates sehen und installieren.', 'Gibt es dort einen Schalter für das automatische Laden, einschalten.'], tip: 'Die Namen unterscheiden sich je nach Hersteller. Kommt seit über einem Jahr kein Update mehr, ist das Gerät wohl zu alt.' },
  linux: { name: 'Linux', hint: 'Zum Beispiel Ubuntu', label: 'Sicherheitsupdates automatisch installieren', steps: ['Das Startmenü öffnen und nach „Aktualisierungen“ suchen.', 'Offene Aktualisierungen installieren.', 'In den Einstellungen dort Sicherheitsupdates auf automatisch stellen.'], tip: 'Die Wege unterscheiden sich je nach Linux-System. Im Zweifel hilft die Anleitung Ihres Systems.' },
};
type Sys = keyof typeof S;

export function updates(): Ansicht {
  let sicht: 'wahl' | 'schritte' | 'hilfe' | 'fertig' = 'wahl';
  let sys: Sys = 'windows';
  const zu = (s: typeof sicht) => () => {
    sicht = s;
    return 'oben' as const;
  };
  return {
    titel: 'Updates',
    zeigen() {
      const c = S[sys];
      if (sicht === 'fertig')
        return abschluss('Updates', html`<p>Ihr Gerät schließt bekannte Lücken ab jetzt selbst. Startet es dafür gelegentlich neu, ist das in Ordnung.</p><p><strong>Gut zu wissen:</strong> Ein echtes Update kommt nie per Mail, Anruf oder aufspringendem Fenster im Internet.</p>`, knopf('wahl', 'Weiteres Gerät einrichten', 'neben'));
      if (sicht === 'hilfe')
        return html`${kopf()}<main><h1>Kein Problem, das liegt nicht an Ihnen</h1><p>Menüs heißen je nach Hersteller und Version anders. Zwei Wege führen fast immer hin:</p><h2>Suchen statt blättern</h2><p>Öffnen Sie die Einstellungen. Tippen Sie dort ins Suchfeld das Wort <strong>Update</strong>.</p><h2>Jemanden dazuholen</h2><p>Fragen Sie eine Person, die Sie persönlich kennen. Lassen Sie nie einen Anrufer auf Ihr Gerät, auch nicht „vom Kundendienst“.</p><div class="unten">${knopf('schritte', 'Noch einmal versuchen')}</div></main>`;
      if (sicht === 'schritte')
        return html`${kopf()}<main><h1>So finden Sie den Schalter</h1>${schritte(c.steps)}<figure class="schalter"><figcaption>So ungefähr sieht es dort aus</figcaption><div><span>${c.label}</span><svg role="img" aria-label="Schalter steht auf Ein" width="52" height="30" viewBox="0 0 52 30"><rect width="52" height="30" rx="15" fill="#14273A"/><circle cx="37" cy="15" r="11" fill="#FFFFFF"/></svg></div></figure><p class="klein">${c.tip}</p><div class="unten"><h2>Was sehen Sie bei sich?</h2>${knopf('fertig', 'Automatik ist an')}${knopf('hilfe', 'Ich finde es nicht', 'neben')}${knopf('wahl', 'Anderes Gerät wählen', 'text')}</div></main>`;
      return html`${kopf()}<main><h1>Welches Gerät richten wir ein?</h1><p>Updates schließen Lücken, durch die Angreifer hineinkommen. Am besten laufen sie von allein.</p><div class="zeilen">${(Object.keys(S) as Sys[]).map((k) => html`<button type="button" data-a="sys:${k}"><span><strong>${S[k].name}</strong><small>${S[k].hint}</small></span><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A01E63" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`)}</div><p class="klein">Mehrere Geräte? Nehmen Sie eins nach dem anderen.</p></main>`;
    },
    aktionen: {
      sys: (k) => {
        sys = k as Sys;
        sicht = 'schritte';
        return 'oben';
      },
      wahl: zu('wahl'),
      schritte: zu('schritte'),
      hilfe: zu('hilfe'),
      fertig: () => {
        anzuenden('updates');
        return zu('fertig')();
      },
    },
  };
}
