// Neuere Node-Versionen bringen ein eigenes localStorage mit, das ohne Startoption undefiniert ist
// und das von jsdom verdeckt. Hier wird das von jsdom eingesetzt.
const fenster = (globalThis as unknown as { jsdom: { window: Window & { Storage: typeof Storage } } }).jsdom.window;
Object.defineProperty(globalThis, 'localStorage', { value: fenster.localStorage, configurable: true });
Object.defineProperty(globalThis, 'Storage', { value: fenster.Storage, configurable: true });
