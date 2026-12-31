// Kleiner Unterbau: maskierende HTML-Vorlagen und Ansichten mit Aktionen über data-a="name:wert".

export class Sicher {
  constructor(readonly s: string) {}
}

const maskieren = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function wert(x: unknown): string {
  if (x instanceof Sicher) return x.s;
  if (Array.isArray(x)) return x.map(wert).join('');
  if (x === null || x === undefined || x === false || x === true) return '';
  return maskieren(String(x));
}

export function html(teile: TemplateStringsArray, ...werte: unknown[]): Sicher {
  return new Sicher(teile.reduce((aus, t, i) => aus + t + (i < werte.length ? wert(werte[i]) : ''), ''));
}

/** 'oben' = neuer Abschnitt: nach oben springen und die Überschrift vorlesen lassen. 'fehlt' = zum ersten offenen Kästchen gehen. */
export type Folge = 'oben' | 'fehlt' | void;

export interface Ansicht {
  titel: string;
  zeigen(): Sicher;
  aktionen?: Record<string, (wert: string) => Folge | Promise<Folge>>;
}

export function ansage(text: string): void {
  const el = document.getElementById('ansage');
  if (el) el.textContent = text;
}

function zumFehlenden(root: HTMLElement): void {
  const el = root.querySelector<HTMLElement>('.fehlt');
  el?.querySelector('input')?.focus({ preventScroll: true });
  el?.scrollIntoView?.({ block: 'nearest' });
}

function nachOben(root: HTMLElement): void {
  window.scrollTo(0, 0);
  const h = root.querySelector<HTMLElement>('h1');
  if (!h) return;
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}

export function einhaengen(root: HTMLElement, a: Ansicht, fokus = true): void {
  document.title = a.titel === 'Lotse' ? 'Lotse' : `${a.titel} – Lotse`;
  const malen = (): void => {
    root.innerHTML = a.zeigen().s;
  };
  const ausfuehren = async (el: HTMLElement): Promise<void> => {
    const ruf = el.dataset.a!;
    const [name, ...rest] = ruf.split(':');
    const folge = await a.aktionen?.[name!]?.(rest.join(':'));
    malen();
    if (folge === 'oben') nachOben(root);
    else if (folge === 'fehlt') zumFehlenden(root);
    else root.querySelector<HTMLElement>(`[data-a="${CSS.escape(ruf)}"]`)?.focus({ preventScroll: true });
  };
  const ziel = (e: Event): HTMLElement | null => (e.target as Element).closest<HTMLElement>('[data-a]');
  root.onclick = (e) => {
    const el = ziel(e);
    if (el instanceof HTMLButtonElement && !el.disabled) void ausfuehren(el);
  };
  root.onchange = (e) => {
    const el = ziel(e);
    if (el instanceof HTMLInputElement) void ausfuehren(el);
  };
  malen();
  if (fokus) nachOben(root);
}

// ---- Bausteine ----

export const kopf = (): Sicher => html`<header class="kopf"><a href="#/">Zur Karte</a><a class="notruf" href="#/notfall">Notfall</a></header>`;

export const knopf = (a: string, text: string, klasse = 'haupt', aus = false): Sicher =>
  html`<button type="button" class="knopf ${klasse}" data-a="${a}"${aus ? new Sicher(' disabled') : ''}>${text}</button>`;

export const wahl = (a: string, text: unknown, an: boolean, klasse = ''): Sicher =>
  html`<button type="button" class="wahl ${klasse}" data-a="${a}" aria-pressed="${an ? 'true' : 'false'}">${text}</button>`;

export const haken = (a: string, an: boolean, inhalt: Sicher, fehlt = false): Sicher =>
  html`<label class="haken${fehlt ? ' fehlt' : ''}"><input type="checkbox" data-a="${a}"${an ? new Sicher(' checked') : ''}><span>${inhalt}</span></label>`;

export const extern = (url: string, text: string, klasse = ''): Sicher => {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return html`<span class="extern"><a class="${klasse}" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a><small>Führt zu ${host}</small></span>`;
};

export const schritte = (liste: readonly string[]): Sicher => html`<ol class="schritte">${liste.map((t) => html`<li>${t}</li>`)}</ol>`;

export const feuer = (): Sicher =>
  html`<svg class="feuer" aria-hidden="true" viewBox="-85 -85 170 170"><circle r="66" fill="#F9CF4F"/><path d="M5 -5C28 -50 54 -74 78 -78C80 -52 56 -20 5 -5Z" fill="#A01E63"/><path d="M0 -31L8 -10.7L29.5 -9.6L12.7 4.1L18.2 25L0 13.2L-18.2 25L-12.7 4.1L-29.5 -9.6L-8 -10.7Z" fill="#14273A"/></svg>`;

export const abschluss = (name: string, inhalt: Sicher, extra: Sicher | null = null): Sicher =>
  html`${kopf()}<main class="fertig">${feuer()}<h1>Das Leuchtfeuer „${name}“ brennt</h1>${inhalt}<div class="unten"><a class="knopf haupt" href="#/">Zurück zur Karte</a>${extra}</div></main>`;
