// SCREEN 2: Welcome + zaroori permissions.
// ALL ALLOW dabao: ek ke baad ek sab permission maangi jayengi. NEXT dabao: Home khulega.
// Battery ke liye Android mein permission nahi hoti, sirf charge level padha jaata hai.
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';
import * as MediaLibrary from 'expo-media-library';
import * as Battery from 'expo-battery';
import { markWelcomeDone } from '../lib/session';

type Result = { ok: boolean; note?: string };
type Perm = { key: string; label: string; icon: keyof typeof Ionicons.glyphMap; color: string; ask: () => Promise<Result> };

const PERMS: Perm[] = [
  { key: 'notif', label: 'Notification', icon: 'notifications-outline', color: '#00a5c0',
    ask: async () => ({ ok: (await Notifications.requestPermissionsAsync()).granted }) },
  { key: 'cam', label: 'Camera', icon: 'camera-outline', color: '#1a0dab',
    ask: async () => ({ ok: (await Camera.requestCameraPermissionsAsync()).granted }) },
  { key: 'loc', label: 'Location', icon: 'location-outline', color: '#e5173f',
    ask: async () => ({ ok: (await Location.requestForegroundPermissionsAsync()).granted }) },
  { key: 'mic', label: 'Mike on', icon: 'mic-outline', color: '#1a0dab',
    ask: async () => ({ ok: (await Camera.requestMicrophonePermissionsAsync()).granted }) },
  { key: 'bat', label: 'Battery', icon: 'battery-charging-outline', color: '#19c24a',
    ask: async () => {
      const l = await Battery.getBatteryLevelAsync();
      return { ok: l >= 0, note: l >= 0 ? Math.round(l * 100) + '%' : undefined };
    } },
  { key: 'media', label: 'Gallery / Media', icon: 'images-outline', color: '#d97706',
    ask: async () => ({ ok: (await MediaLibrary.requestPermissionsAsync()).granted }) },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [res, setRes] = useState<Record<string, Result>>({});
  const [busy, setBusy] = useState(false);

  const run = async (p: Perm) => {
    let r: Result;
    try { r = await p.ask(); } catch { r = { ok: false }; }
    setRes((x) => ({ ...x, [p.key]: r }));
  };

  const allow = async () => {
    setBusy(true);
    for (const p of PERMS) await run(p);
    setBusy(false);
  };

  const next = async () => {
    await markWelcomeDone();
    router.replace('/home'); // -> SCREEN 3
  };

  const denied = PERMS.some((p) => res[p.key] && !res[p.key].ok);

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <View style={s.top}>
        <View style={s.logo}><Ionicons name="sparkles" size={52} color="#fff" /></View>
        <Text style={s.title}>Welcome to Master AI</Text>
        <Text style={s.sub}>Aapke saare AI tools ek jagah. Behtar kaam ke liye neeche ki ijazat dein.</Text>
      </View>

      <View style={[s.sheet, { paddingBottom: insets.bottom + 18 }]}>
        <Text style={s.h}>Permission this app</Text>
        <ScrollView contentContainerStyle={{ gap: 10 }}>
          {PERMS.map((p) => {
            const r = res[p.key];
            return (
              <Pressable
                key={p.key}
                style={[s.perm, r?.ok && s.ok, r && !r.ok && s.no]}
                onPress={() => run(p)}
                disabled={busy}
              >
                <Ionicons name={p.icon} size={24} color={p.color} />
                <Text style={s.permTxt}>{p.label}</Text>
                <Text style={s.state}>{r ? (r.ok ? r.note ?? 'Allowed' : 'Blocked') : 'Allow'}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {denied ? (
          <Pressable onPress={() => Linking.openSettings()}>
            <Text style={s.settings}>Jo mana kiya wo chalu karne ke liye Phone Settings kholo</Text>
          </Pressable>
        ) : null}

        <View style={s.btns}>
          <Pressable style={[s.all, busy && { opacity: 0.6 }]} onPress={allow} disabled={busy}>
            <Text style={s.allTxt}>{busy ? 'Ruko...' : 'ALL ALLOW'}</Text>
          </Pressable>
          <Pressable style={s.next} onPress={next} disabled={busy}>
            <Text style={s.nextTxt}>NEXT</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#a9adb4' },
  top: { alignItems: 'center', gap: 10, paddingHorizontal: 28, paddingVertical: 24 },
  logo: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#0b8bf5', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: '#0e1726', textAlign: 'center' },
  sub: { fontSize: 14, color: '#2b3340', textAlign: 'center' },
  sheet: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 22, paddingTop: 18, gap: 12 },
  h: { fontSize: 21, fontWeight: '800', color: '#0a3d9e', textAlign: 'center' },
  perm: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#e3e5e8', borderRadius: 999, paddingVertical: 12, paddingHorizontal: 18 },
  ok: { backgroundColor: '#c9f5d8' },
  no: { backgroundColor: '#fcd5d5' },
  permTxt: { flex: 1, fontSize: 17, color: '#0e1726' },
  state: { fontSize: 12, color: '#445', fontWeight: '600' },
  settings: { color: '#0a3d9e', fontWeight: '600', textAlign: 'center', fontSize: 13 },
  btns: { flexDirection: 'row', gap: 12 },
  all: { flex: 1, borderRadius: 999, borderWidth: 2, borderColor: '#0b8bf5', paddingVertical: 12, alignItems: 'center' },
  allTxt: { color: '#0b8bf5', fontSize: 17, fontWeight: '800' },
  next: { flex: 1, borderRadius: 999, backgroundColor: '#0b8bf5', paddingVertical: 14, alignItems: 'center' },
  nextTxt: { color: '#fff', fontSize: 19, fontWeight: '800', fontStyle: 'italic' },
});
