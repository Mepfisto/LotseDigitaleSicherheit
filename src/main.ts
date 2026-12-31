import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-600.css';
import '@fontsource/atkinson-hyperlegible-next/latin-800.css';
import './styles.css';
import { einhaengen } from './ui.ts';
import { SEITEN, seite } from './router.ts';
import { oeffnen } from './zugang.ts';
import { beobachten } from './install.ts';
import { neuLaden } from './store.ts';
import { leiste } from './leiste.ts';

const root = document.getElementById('app')!;
root.before(leiste(root));

// Neue Version bereit: nicht mitten in einer Übung neu laden, sondern beim nächsten Seitenwechsel.
let neueVersion = false;
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    neueVersion = true;
  });
}

const kontakt = await oeffnen(root);
void navigator.storage?.persist?.().catch(() => false);

const zeichnen = (fokus: boolean): void => einhaengen(root, SEITEN[seite(location.hash)]!(kontakt), fokus);

window.addEventListener('hashchange', () => {
  if (neueVersion) location.reload();
  else zeichnen(true);
});
// Ein anderer Tab hat etwas geändert oder gelöscht
window.addEventListener('storage', neuLaden);
beobachten(() => {
  if (seite(location.hash) === 'installieren') zeichnen(false);
});
// Nach Tagen wieder nach vorn geholt: Karte und Monats-Check sollen den heutigen Monat zeigen
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ['', 'monatscheck'].includes(seite(location.hash))) zeichnen(false);
});
zeichnen(false);
