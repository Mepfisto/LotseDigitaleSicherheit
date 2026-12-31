import { beforeEach, describe, expect, it, vi } from 'vitest';
import { aendern, checkFertig, leer, lesen, loeschen, monat, neuLaden, pruefen } from '../src/store.ts';
import { googleLink, ics, naechsterTermin, TAGE } from '../src/kalender.ts';
import { entschluesseln, schluesselAus, verschluesseln } from '../src/krypto.ts';
import { passtNicht, rangliste } from '../src/content/manager.ts';
import { MANAGER } from '../src/store.ts';
import { seite } from '../src/router.ts';
import { system } from '../src/install.ts';
import { html } from '../src/ui.ts';

beforeEach(() => {
  localStorage.clear();
  neuLaden();
});

describe('Speicher', () => {
  it('startet leer und merkt sich Änderungen', () => {
    expect(lesen()).toEqual(leer());
    aendern((d) => void d.etappen.push('mail'));
    neuLaden();
    expect(lesen().etappen).toEqual(['mail']);
    loeschen();
    neuLaden();
    expect(lesen()).toEqual(leer());
  });
  it.each(['{kaputt', '[]', 'null', '7', '{"v":2,"etappen":["mail"]}'])('übersteht defekte Daten: %s', (s) => {
    localStorage.setItem('lotse-v1', s);
    expect(lesen()).toEqual(leer());
  });
  it('verwirft unbekannte Werte', () => {
    const d = pruefen({ v: 1, etappen: ['mail', 'x', '<b>'], checks: { '2026-13': [0], '2026-12': [0, 9] }, erinnerung: 5, pw: { schritt: 7, geraete: ['mac'], manager: 'evil' } });
    expect(d.etappen).toEqual(['mail']);
    expect(d.checks).toEqual({ '2026-12': [0] });
    expect(d.erinnerung).toBeNull();
    expect(d.pw.manager).toBeNull();
    expect(d.pw.schritt).toBe(3);
  });
  it('läuft ohne nutzbaren Speicher weiter', () => {
    const s = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('gesperrt'); });
    const g = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('gesperrt'); });
    aendern((d) => void d.etappen.push('anruf'));
    expect(lesen().etappen).toEqual(['anruf']);
    s.mockRestore();
    g.mockRestore();
  });
  it('trennt Monate über den Jahreswechsel', () => {
    aendern((d) => void (d.checks['2026-12'] = [0, 1, 2, 3]));
    expect(checkFertig(lesen(), monat(new Date(2026, 11, 31)))).toBe(true);
    expect(checkFertig(lesen(), monat(new Date(2027, 0, 1)))).toBe(false);
  });
});

describe('Kalender', () => {
  it('nimmt den nächsten Termin, auch über den Jahreswechsel', () => {
    expect(naechsterTermin(10, new Date(2026, 11, 9))).toBe('20261210');
    expect(naechsterTermin(10, new Date(2026, 11, 10))).toBe('20270110');
    expect(naechsterTermin(1, new Date(2026, 11, 31))).toBe('20270101');
    expect(naechsterTermin(20, new Date(2027, 0, 31))).toBe('20270220');
  });
  it.each(TAGE)('erzeugt eine gültige Datei für den %i.', (tag) => {
    const t = ics(tag, new Date(2026, 11, 31, 12));
    expect(t).toContain(`RRULE:FREQ=MONTHLY;BYMONTHDAY=${tag}\r\n`);
    expect(t).toMatch(/^BEGIN:VCALENDAR\r\n[^]*BEGIN:VALARM[^]*END:VCALENDAR\r\n$/);
    for (const z of t.split('\r\n')) expect(new TextEncoder().encode(z).length).toBeLessThanOrEqual(75);
    expect(t.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
  });
  it('baut den Google-Link als Serie', () => {
    const u = new URL(googleLink(10, new Date(2026, 11, 31)));
    expect(u.host).toBe('calendar.google.com');
    expect(u.searchParams.get('recur')).toBe('RRULE:FREQ=MONTHLY;BYMONTHDAY=10');
    expect(u.searchParams.get('dates')).toBe('20270110T100000/20270110T101000');
  });
});

describe('Verschlüsselung', () => {
  const kontakt = { name: 'Erika Beispiel', anschrift: 'Testweg 1\n12345 Musterstadt', email: 'erika@example.org' };
  it('öffnet nur mit dem richtigen Code und verrät keinen Klartext', async () => {
    const datei = await verschluesseln(kontakt, 'ein-langer-testcode');
    if (datei.modus !== 'gesperrt') throw new Error('nicht gesperrt');
    expect(JSON.stringify(datei)).not.toMatch(/Erika|Testweg|example/);
    const key = await schluesselAus('ein-langer-testcode');
    expect(key.extractable).toBe(false);
    expect(await entschluesseln(datei, key)).toEqual(kontakt);
    // Neuer Build, gleicher Code: gemerkter Schlüssel gilt weiter
    const neu = await verschluesseln(kontakt, 'ein-langer-testcode');
    if (neu.modus !== 'gesperrt') throw new Error('nicht gesperrt');
    expect(neu.daten).not.toBe(datei.daten);
    expect(await entschluesseln(neu, key)).toEqual(kontakt);
    await expect(entschluesseln(datei, await schluesselAus('ein-anderer-testcode'))).rejects.toThrow();
  });
  it('lehnt kurze Codes ab', async () => {
    await expect(verschluesseln(kontakt, 'kurz')).rejects.toThrow();
  });
});

describe('Vorschlag für den Passwortmanager', () => {
  it('nimmt ohne Wünsche den einfachsten Weg', () => {
    expect(rangliste(['iphone', 'mac'], [])[0]).toBe('apple');
    expect(rangliste(['android'], [])[0]).toBe('google');
  });
  it('folgt den Wünschen', () => {
    expect(rangliste(['iphone', 'windows'], ['gratis', 'europa', 'pruefung'])[0]).toBe('proton');
    expect(rangliste(['windows', 'android'], ['geprueft', 'unabhaengig', 'pruefung'])[0]).toBe('onepassword');
  });
  it('schlägt Apple nie für Android oder Linux und LastPass gar nicht vor', () => {
    expect(passtNicht('apple', ['iphone', 'android'])).toContain('Android');
    const alle = ['gratis', 'einfach', 'europa', 'offen', 'pruefung', 'unabhaengig', 'geprueft'] as const;
    const geraete = ['iphone', 'mac', 'windows', 'android', 'linux'] as const;
    for (let g = 1; g < 32; g++)
      for (let w = 0; w < 128; w++) {
        const gs = geraete.filter((_, i) => g & (1 << i));
        const r = rangliste(gs, alle.filter((_, i) => w & (1 << i)));
        expect(r).toHaveLength(MANAGER.length);
        expect(r[0]).not.toBe('lastpass');
        expect(passtNicht(r[0]!, gs)).toBeNull();
      }
  });
});

it('führt unbekannte Adressen zur Karte', () => {
  expect(seite('#/anruf')).toBe('anruf');
  for (const h of ['', '#/', '#/gibtsnicht', '#/__proto__', '#/constructor']) expect(seite(h)).toBe('');
});

it('erkennt Systeme, auch das iPad als Mac', () => {
  expect(system('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 5)).toBe('ios');
  expect(system('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 0)).toBe('mac');
  expect(system('Mozilla/5.0 (Linux; Android 16)', 5)).toBe('android');
  expect(system('Mozilla/5.0 (Windows NT 10.0)', 0)).toBe('andere');
});

it('maskiert eingesetzte Texte', () => {
  expect(html`<p title="${'"x'}">${'<img onerror=1>'}</p>`.s).toBe('<p title="&quot;x">&lt;img onerror=1&gt;</p>');
});
