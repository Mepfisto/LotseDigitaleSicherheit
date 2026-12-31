interface InstallEreignis extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let ereignis: InstallEreignis | null = null;

export function beobachten(neuZeichnen: () => void): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ereignis = e as InstallEreignis;
    neuZeichnen();
  });
}

export const kannInstallieren = (): boolean => ereignis !== null;

export async function installieren(): Promise<void> {
  if (!ereignis) return;
  await ereignis.prompt();
  await ereignis.userChoice;
  ereignis = null; // lässt sich nur einmal verwenden
}

export const istInstalliert = (): boolean =>
  (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || (navigator as { standalone?: boolean }).standalone === true;

export function system(ua = navigator.userAgent, finger = navigator.maxTouchPoints): 'ios' | 'android' | 'mac' | 'andere' {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && finger > 1)) return 'ios'; // iPads melden sich als Mac
  if (/Android/.test(ua)) return 'android';
  return /Macintosh/.test(ua) ? 'mac' : 'andere';
}
