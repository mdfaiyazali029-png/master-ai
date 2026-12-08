// Roz ki limit: har 2 ghante mein LIMIT credit, phir apne-aap reset.
// NOTE: yeh limit phone mein rakhi hai. App ka data saaf karke koi reset kar sakta hai.
// Asli limit baad mein server par jayegi.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const LIMIT = 10;
export const RESET_HOURS = 2;
const KEY = 'masterai_usage';

type Usage = { start: number; used: number };
const listeners = new Set<() => void>();

export function onCreditsChange(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

async function read(): Promise<Usage> {
  try {
    const v = await AsyncStorage.getItem(KEY);
    let u: Usage = v ? JSON.parse(v) : { start: Date.now(), used: 0 };
    if (Date.now() - u.start > RESET_HOURS * 3600e3) u = { start: Date.now(), used: 0 };
    return u;
  } catch {
    return { start: Date.now(), used: 0 };
  }
}

export async function creditText(): Promise<string> {
  const u = await read();
  const left = Math.max(0, LIMIT - u.used);
  if (u.used === 0) return `${left} credit`;
  const m = Math.max(0, Math.ceil((u.start + RESET_HOURS * 3600e3 - Date.now()) / 60000));
  return `${left} credit · ${Math.floor(m / 60)}h ${m % 60}m`;
}

export async function spendCredit(n = 1): Promise<boolean> {
  const u = await read();
  if (u.used + n > LIMIT) return false;
  u.used += n;
  try { await AsyncStorage.setItem(KEY, JSON.stringify(u)); } catch {}
  listeners.forEach((f) => f());
  return true;
}

// Kaam fail ho jaye to credit wapas
export async function refundCredit(n = 1) {
  const u = await read();
  u.used = Math.max(0, u.used - n);
  try { await AsyncStorage.setItem(KEY, JSON.stringify(u)); } catch {}
  listeners.forEach((f) => f());
}
