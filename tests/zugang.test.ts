import { afterEach, expect, it, vi } from 'vitest';
import { oeffnen } from '../src/zugang.ts';
import { verschluesseln, type Kontakt } from '../src/krypto.ts';

const kontakt: Kontakt = { name: 'Erika Beispiel', anschrift: 'Testweg 1', email: 'erika@example.org' };
const CODE = 'ein-langer-testcode';

/** Kleinster Ersatz für IndexedDB: ein Fach mit get, put und delete. */
function fach(): Map<string, unknown> {
  const m = new Map<string, unknown>();
  const antwort = (result: unknown) => ({ result });
  vi.stubGlobal('indexedDB', {
    open: () => {
      const auf: Record<string, unknown> = {};
      auf.result = {
        close() {},
        createObjectStore() {},
        transaction: () => {
          const tx: Record<string, unknown> = {
            objectStore: () => ({
              get: (k: string) => antwort(m.get(k)),
              put: (v: unknown, k: string) => antwort(m.set(k, v)),
              delete: (k: string) => antwort(m.delete(k)),
            }),
          };
          setTimeout(() => (tx.oncomplete as () => void)());
          return tx;
        },
      };
      setTimeout(() => (auf.onsuccess as () => void)());
      return auf;
    },
  });
  return m;
}
const server = (inhalt: unknown) => vi.stubGlobal('fetch', async () => new Response(JSON.stringify(inhalt)));
const neuesBlatt = (): HTMLElement => {
  document.body.innerHTML = '<div id="app"></div>';
  return document.getElementById('app')!;
};
const absenden = (root: HTMLElement, code: string): void => {
  root.querySelector<HTMLInputElement>('#code')!.value = code;
  root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
};

afterEach(() => vi.unstubAllGlobals());

it('öffnet mit dem Code, merkt das Gerät und sperrt nach einem neuen Code', async () => {
  const m = fach();
  server(await verschluesseln(kontakt, CODE));
  let root = neuesBlatt();
  const offen = oeffnen(root);
  await vi.waitFor(() => expect(root.querySelector('#code')).not.toBeNull());
  absenden(root, 'falscher-testcode-1');
  await vi.waitFor(() => expect(root.querySelector('#fehler')!.textContent).toContain('stimmt nicht'), 5000);
  expect(m.size).toBe(0);
  absenden(root, ` ${CODE} `);
  expect(await offen).toEqual(kontakt);
  expect(m.size).toBe(1);

  root = neuesBlatt();
  expect(await oeffnen(root)).toEqual(kontakt); // ohne Nachfrage
  expect(root.innerHTML).toBe('');

  server(await verschluesseln(kontakt, 'ein-neuer-testcode'));
  void oeffnen(root);
  await vi.waitFor(() => expect(root.querySelector('#code')).not.toBeNull());
  expect(m.size).toBe(0);
});

it('merkt sich nichts, wenn der Haken fehlt', async () => {
  const m = fach();
  server(await verschluesseln(kontakt, CODE));
  const root = neuesBlatt();
  const offen = oeffnen(root);
  await vi.waitFor(() => expect(root.querySelector('#code')).not.toBeNull());
  root.querySelector<HTMLInputElement>('#merken')!.checked = false;
  absenden(root, CODE);
  await offen;
  expect(m.size).toBe(0);
});

it('bleibt zu, wenn die Zugangsdatei fehlt', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
  const root = neuesBlatt();
  void oeffnen(root);
  await vi.waitFor(() => expect(root.textContent).toContain('nicht erreichbar'));
});

it('zeigt offen ohne Sperre', async () => {
  server({ modus: 'offen', kontakt });
  expect(await oeffnen(neuesBlatt())).toEqual(kontakt);
});
