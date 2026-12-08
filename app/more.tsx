// Aur: account, limit ki jaankari, tools ke shortcut, logout.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BigButton, C, Header } from '../lib/ui';
import { loadSession, logout } from '../lib/session';
import { clearLastError, readLastError, type LastError } from '../lib/errorLog';
import { LIMIT, RESET_HOURS } from '../lib/credits';

const LINKS: { name: string; icon: keyof typeof Ionicons.glyphMap; to: string }[] = [
  { name: 'Chat', icon: 'chatbubble-ellipses', to: '/chat' },
  { name: 'Image generate', icon: 'image', to: '/image' },
  { name: 'Video prompt', icon: 'videocam', to: '/video' },
  { name: 'Code generate', icon: 'code-slash', to: '/code' },
  { name: 'Editor', icon: 'create', to: '/editor' },
  { name: 'Photo edit', icon: 'color-wand', to: '/photo' },
  { name: 'Cleaner', icon: 'sparkles', to: '/cleaner' },
];

export default function MoreScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [lastErr, setLastErr] = useState<LastError | null>(null);

  useEffect(() => {
    loadSession().then((s) => setEmail(s.user?.email ?? '')).catch(() => {});
    readLastError().then(setLastErr);
  }, []);

  const signOut = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <View style={s.root}>
      <Header title="Aur" back />
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.card}>
          <Text style={s.label}>Account</Text>
          <Text style={s.value}>{email || 'Login nahi hai'}</Text>
        </View>
        <View style={s.card}>
          <Text style={s.label}>Limit</Text>
          <Text style={s.value}>Har {RESET_HOURS} ghante mein {LIMIT} credit. Har chat, image ya code par 1 credit.</Text>
        </View>
        {lastErr ? (
          <View style={s.card}>
            <Text style={s.label}>Aakhri error ({lastErr.fatal ? 'app band hui' : 'chhoti galti'}) {new Date(lastErr.t).toLocaleString()}</Text>
            <Text selectable style={s.value}>{lastErr.msg}</Text>
            <Text selectable style={s.stack}>{lastErr.stack}</Text>
            <BigButton label="Error saaf karo" onPress={() => clearLastError().then(() => setLastErr(null))} />
          </View>
        ) : null}
        {LINKS.map((l) => (
          <Pressable key={l.name} style={s.link} onPress={() => router.push(l.to as any)}>
            <Ionicons name={l.icon} size={22} color={C.blue} />
            <Text style={s.linkTxt}>{l.name}</Text>
            <Ionicons name="chevron-forward" size={18} color={C.mute} />
          </Pressable>
        ))}
        <BigButton label="Logout" onPress={signOut} />
        <Text style={s.ver}>Master AI 0.1</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 10 },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, gap: 4 },
  label: { color: C.mute, fontSize: 12, fontWeight: '600' },
  value: { color: C.ink, fontSize: 15 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14 },
  linkTxt: { flex: 1, color: C.ink, fontSize: 15, fontWeight: '600' },
  stack: { color: C.mute, fontSize: 11 },
  ver: { textAlign: 'center', color: C.mute, fontSize: 12, marginTop: 6 },
});
