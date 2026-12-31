// Sperre der Testphase. Geschützt sind die Kontaktdaten: Sie liegen nur verschlüsselt auf dem Server.
// Die Anleitungen selbst sind im öffentlichen Quelltext lesbar, für sie ist die Sperre nur ein Vorhang.
import { entschluesseln, schluesselAus, type Kontakt, type ZugangsDatei } from './krypto.ts';
import { html } from './ui.ts';

// ---- Schlüssel auf dem Gerät merken (nicht auslesbar, daher IndexedDB statt localStorage) ----

function speicher<T>(modus: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((ok, fehler) => {
    const auf = indexedDB.open('lotse-zugang', 1);
    auf.onupgradeneeded = () => auf.result.createObjectStore('s');
    auf.onerror = () => fehler(auf.error);
    auf.onsuccess = () => {
      const db = auf.result;
      const tx = db.transaction('s', modus);
      const r = f(tx.objectStore('s'));
      tx.oncomplete = () => {
        db.close();
        ok(r.result);
      };
      tx.onerror = tx.onabort = () => {
        db.close();
        fehler(tx.error);
      };
    };
  });
}

const gemerkt = (): Promise<CryptoKey | undefined> => speicher('readonly', (s) => s.get('schluessel')).catch(() => undefined);
const merken = (k: CryptoKey): Promise<unknown> => speicher('readwrite', (s) => s.put(k, 'schluessel')).catch(() => undefined);
const vergessen = (): Promise<unknown> => speicher('readwrite', (s) => s.delete('schluessel')).catch(() => undefined);

async function holen(): Promise<ZugangsDatei> {
  const r = await fetch(`${import.meta.env.BASE_URL}zugang.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`zugang.json: ${r.status}`);
  return (await r.json()) as ZugangsDatei;
}

/** Löst erst auf, wenn die App geöffnet werden darf. null = lokaler Stand ohne Kontaktdaten. */
export async function oeffnen(root: HTMLElement): Promise<Kontakt | null> {
  let datei: ZugangsDatei;
  try {
    datei = await holen();
  } catch {
    root.innerHTML = html`<main class="tor"><h1>Lotse ist gerade nicht erreichbar</h1><p>Bitte prüfen Sie die Internetverbindung und versuchen Sie es noch einmal.</p><button type="button" class="knopf haupt">Noch einmal versuchen</button></main>`.s;
    root.querySelector('button')!.onclick = () => location.reload();
    return new Promise(() => {});
  }
  if (datei.modus === 'offen') return datei.kontakt;
  if (datei.modus === 'lokal') return null;

  const key = await gemerkt();
  if (key) {
    try {
      return await entschluesseln(datei, key);
    } catch {
      await vergessen(); // Code wurde geändert
    }
  }
  return fragen(root, datei);
}

function fragen(root: HTMLElement, datei: { iv: string; daten: string }): Promise<Kontakt> {
  document.title = 'Zugang – Lotse';
  root.innerHTML = html`<main class="tor"><h1>Lotse ist noch im Test</h1><p>Zum Öffnen brauchen Sie den Zugangscode, den Sie mit der Einladung bekommen haben.</p>
    <form><label for="code">Zugangscode</label><input id="code" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" required aria-describedby="fehler">
    <label class="haken"><input type="checkbox" id="merken" checked><span>Auf diesem Gerät merken</span></label>
    <p id="fehler" class="fehler" role="alert"></p><button type="submit" class="knopf haupt">Öffnen</button></form>
    <p class="wichtig"><strong>Geben Sie hier nie eines Ihrer eigenen Passwörter ein.</strong> Lotse fragt danach auch später nicht.</p></main>`.s;
  const feld = root.querySelector<HTMLInputElement>('#code')!;
  const knopf = root.querySelector<HTMLButtonElement>('button')!;
  const fehler = root.querySelector<HTMLElement>('#fehler')!;
  feld.focus();
  return new Promise((ok) => {
    root.querySelector('form')!.onsubmit = async (e) => {
      e.preventDefault();
      if (knopf.disabled) return;
      knopf.disabled = true;
      knopf.textContent = 'Wird geprüft …';
      fehler.textContent = '';
      try {
        const key = await schluesselAus(feld.value.trim());
        const kontakt = await entschluesseln(datei, key);
        if (root.querySelector<HTMLInputElement>('#merken')!.checked) await merken(key);
        ok(kontakt);
      } catch {
        fehler.textContent = 'Der Code stimmt nicht. Bitte prüfen Sie Groß- und Kleinschreibung.';
        knopf.disabled = false;
        knopf.textContent = 'Öffnen';
        feld.select();
      }
    };
  });
}
