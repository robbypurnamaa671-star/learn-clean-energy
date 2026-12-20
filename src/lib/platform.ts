// Thin wrapper around Capacitor so the app also runs in a normal browser.
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

export const isNative = () => Capacitor.isNativePlatform();

/**
 * Save or share a text file. On Android it is written to the app cache and the system
 * share sheet opens, so the user chooses where it goes (Drive, Files, email…).
 * No storage permission is needed. In a browser it downloads directly.
 */
export async function shareTextFile(filename: string, text: string, mime: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  if (isNative()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const res = await Filesystem.writeFile({ path: filename, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try {
      await Share.share({ title: filename, files: [res.uri] });
      return 'shared';
    } catch (e) {
      if (String(e).toLowerCase().includes('cancel')) return 'cancelled';
      throw e;
    }
  }
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}

export async function applySystemBars(theme: 'light' | 'dark') {
  if (!isNative()) return;
  try {
    // Style.Dark = light text for dark backgrounds
    await SystemBars.setStyle({ style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
  } catch {
    /* not critical */
  }
}

export async function hideSplash() {
  if (!isNative()) return;
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide();
  } catch {
    /* ignore */
  }
}

export async function exitApp() {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  await App.exitApp();
}

export async function onHardwareBack(handler: () => void) {
  if (!isNative()) return () => {};
  const { App } = await import('@capacitor/app');
  const sub = await App.addListener('backButton', handler);
  return () => sub.remove();
}
