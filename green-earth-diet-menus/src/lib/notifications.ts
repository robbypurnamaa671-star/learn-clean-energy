// Local notifications (on-device only). Permission is requested only when the user turns a reminder on.
import { isNative } from './platform';
import { getSettings } from './settings';
import { dayKey, diffDays, parseDay } from './dates';
import type { InventoryItem } from '../db/schema';

const ID_WATER = 1001;
const ID_PLANNING = 1002;
const EXPIRY_BASE = 2000; // 2000–2099 reserved for expiry reminders
const CHANNEL = 'reminders';

export async function notificationsSupported() {
  return isNative();
}

/** Returns 'granted', 'denied' or 'unsupported'. Prompts the user if needed. */
export async function ensurePermission(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (!isNative()) return 'unsupported';
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  let p = await LocalNotifications.checkPermissions();
  if (p.display === 'prompt' || p.display === 'prompt-with-rationale') p = await LocalNotifications.requestPermissions();
  return p.display === 'granted' ? 'granted' : 'denied';
}

/**
 * Re-creates all scheduled reminders from current settings and inventory.
 * Uses inexact alarms (no exact-alarm permission needed); reminders may arrive a few minutes late.
 */
export async function syncReminders(inventory: InventoryItem[] = []) {
  if (!isNative()) return;
  const s = getSettings();
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  try {
    const perm = await LocalNotifications.checkPermissions();
    const pending = await LocalNotifications.getPending();
    const ours = pending.notifications.filter((n) => n.id === ID_WATER || n.id === ID_PLANNING || (n.id >= EXPIRY_BASE && n.id < EXPIRY_BASE + 100));
    if (ours.length) await LocalNotifications.cancel({ notifications: ours.map((n) => ({ id: n.id })) });
    if (perm.display !== 'granted') return;
    await LocalNotifications.createChannel({ id: CHANNEL, name: 'Reminders', description: 'Meal planning, water and food reminders', importance: 3 }).catch(() => {});
    const [hh, mm] = s.reminderTime.split(':').map(Number);
    const list: Parameters<typeof LocalNotifications.schedule>[0]['notifications'] = [];
    if (s.notifyWater) {
      list.push({ id: ID_WATER, channelId: CHANNEL, title: 'Time for some water?', body: 'Log a glass in Green Earth Diet Menus if you have had one.', schedule: { on: { hour: (hh + 5) % 24, minute: mm }, allowWhileIdle: false }, isExactNotification: false });
    }
    if (s.notifyPlanning) {
      // Weekly, on the day before the user's week starts (Sunday for Monday weeks, Saturday for Sunday weeks). Weekday: 1 = Sunday.
      list.push({ id: ID_PLANNING, channelId: CHANNEL, title: 'Plan the week ahead', body: 'A few minutes of meal planning now makes the week easier and helps avoid waste.', schedule: { on: { weekday: s.weekStart === 1 ? 1 : 7, hour: hh, minute: mm } }, isExactNotification: false });
    }
    if (s.notifyExpiry) {
      const today = dayKey();
      const soon = inventory.filter((i) => i.expiryDate && diffDays(today, i.expiryDate) >= 1 && diffDays(today, i.expiryDate) <= 14).slice(0, 60);
      // Group by the morning before each date, so several items share one reminder.
      const byDay = new Map<string, string[]>();
      soon.forEach((i) => {
        const remind = i.expiryDate as string;
        byDay.set(remind, [...(byDay.get(remind) ?? []), i.name]);
      });
      let n = 0;
      for (const [date, names] of byDay) {
        const at = parseDay(date);
        at.setDate(at.getDate() - 1);
        at.setHours(hh, mm, 0, 0);
        if (at.getTime() <= Date.now() || n >= 100) continue;
        list.push({ id: EXPIRY_BASE + n++, channelId: CHANNEL, title: 'Use soon', body: `${names.slice(0, 3).join(', ')}${names.length > 3 ? ` and ${names.length - 3} more` : ''}: date is tomorrow. Check it and plan a meal.`, schedule: { at }, isExactNotification: false });
      }
    }
    if (list.length) await LocalNotifications.schedule({ notifications: list });
  } catch (e) {
    console.warn('Could not schedule reminders', e);
  }
}
