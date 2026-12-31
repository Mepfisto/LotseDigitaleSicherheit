<p align="center">
  <a href="https://mepfisto.github.io/LotseDigitaleSicherheit/">
    <img src="docs/banner.svg" alt="Lotse – In fünf Etappen zum sicheren Hafen" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://mepfisto.github.io/LotseDigitaleSicherheit/"><strong>🧭 Zur Web-App: mepfisto.github.io/LotseDigitaleSicherheit</strong></a>
</p>

<p align="center">
  <a href="https://github.com/Mepfisto/LotseDigitaleSicherheit/actions/workflows/deploy.yml"><img src="https://github.com/Mepfisto/LotseDigitaleSicherheit/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="https://mepfisto.github.io/LotseDigitaleSicherheit/"><img src="https://img.shields.io/badge/Web--App-Testphase-F9CF4F?logo=googlechrome&logoColor=white" alt="Web-App: Testphase"></a>
  <a href="#was-die-sperre-schützt"><img src="https://img.shields.io/badge/Zugang-mit%20Code-14273A" alt="Zugang: mit Code"></a>
  <a href="docs/quellen.md"><img src="https://img.shields.io/badge/Anleitungen-Quellen-A01E63" alt="Anleitungen: Quellen"></a>
</p>

# Lotse – digitale Sicherheit Schritt für Schritt

Web-App (PWA), die wenig technikaffine Menschen dabei begleitet, ihr digitales Leben sicher einzurichten.

**Grundsatz:** Lotse leitet nur an. Die App hat nie Zugriff auf Passwörter oder sicherheitskritische Systeme und fragt nie danach. Der Fortschritt bleibt im Browser (`localStorage`), es gibt keinen eigenen Server und keine eingebetteten fremden Inhalte.

Adresse: https://mepfisto.github.io/LotseDigitaleSicherheit/ (Testphase, mit Zugangscode)

## Entwickeln

Node 24 oder neuer.

```bash
npm install
npm run dev      # Entwicklungsserver, ohne Sperre, Impressum mit Platzhaltern
npm test
npm run build    # Typprüfung und Build nach dist/
npm run preview
```

| Ort | Inhalt |
| --- | --- |
| `src/views/` | die Bildschirme |
| `src/content/manager.ts` | Passwortmanager: Eigenschaften, Vorschlag, Anleitungen je Gerät |
| `src/leiste.ts` | Vorlesen (nur Stimmen auf dem Gerät) und Schriftgröße |
| `src/store.ts` | einziger Zugriff auf `localStorage`, prüft alles Gelesene |
| `src/kalender.ts` | monatlicher Termin (`.ics` und Google-Link) |
| `src/zugang.ts`, `src/krypto.ts` | Sperrbildschirm, Ver- und Entschlüsselung |
| `scripts/vorbereiten.ts` | erzeugt vor dem Build Zugangsdatei und Kalenderdateien |
| `docs/quellen.md` | Belege der Anleitungen und offene Punkte |
| `prototyp/` | ursprünglicher Entwurf, wird nicht ausgeliefert |

Keine Inline-Styles verwenden: Die Content Security Policy blockiert sie, ein Test achtet darauf.

## Veröffentlichen

Jeder Push auf `main` testet, baut und veröffentlicht. Vorher einmalig im Repository:

1. **Settings → Pages → Source:** „GitHub Actions“
2. **Settings → Secrets and variables → Actions → Secrets:**
   - `SITE_PASSWORD`: Zugangscode, mindestens 12 Zeichen, besser mehrere zufällige Wörter
   - `IMPRESSUM_NAME`, `IMPRESSUM_ANSCHRIFT` (mehrzeilig möglich), `IMPRESSUM_EMAIL`

Fehlt eine Angabe, bricht der Build ab.

### Was die Sperre schützt

Die Kontaktdaten stehen nie im Repository und liegen auf der Seite nur verschlüsselt (AES-256-GCM, PBKDF2 mit 600.000 Runden). Die Anleitungen sind im öffentlichen Quelltext lesbar, für sie ist die Sperre nur ein Vorhang. Jeder kann die verschlüsselte Datei herunterladen und Codes ausprobieren, deshalb muss der Code lang sein.

- **Code ändern:** Secret `SITE_PASSWORD` ändern und die Action starten. Gemerkte Geräte fragen dann neu.
- **Für alle öffnen:** unter „Variables“ `ZUGANG_OFFEN` = `true` anlegen und die Action starten. Ab dann sind Impressum und Seite öffentlich und für Suchmaschinen freigegeben. Vorher Impressum und Datenschutz rechtlich prüfen.

## Aktuell halten

Dependabot schlägt einmal im Monat Updates als Pull Request vor. Der Workflow „Prüfen“ testet jeden Vorschlag. Ist er grün, können Sie den Pull Request übernehmen, danach wird automatisch veröffentlicht.

- **`overrides` in `package.json`:** hebt `glob` für `workbox-build` an, weil die dort verlangte Version bekannte Schwachstellen hat. Der Eintrag kann weg, sobald `npm audit` auch ohne ihn nichts meldet.
- **Vitest bleibt auf Version 4:** Version 5 schreibt eine Datei, die eine abgeschottete Entwicklungsumgebung sperren kann.

## Nach der ersten Veröffentlichung auf echten Geräten prüfen

- [ ] iPhone: Code eingeben, über „Teilen“ installieren, in der App erneut Code eingeben
- [ ] Android: installieren und öffnen
- [ ] Falscher Code wird abgelehnt
- [ ] Fortschritt bleibt nach dem Schließen erhalten
- [ ] Flugmodus: App startet trotzdem
- [ ] Kalendertermin: Datei auf dem iPhone, Google-Link auf Android
- [ ] Am Computer: Bedienung nur mit der Tastatur
- [ ] Offene Punkte aus `docs/quellen.md`
