// Sabhi screens ke kaam aane wale chhote hisse: rang, header, credit chip, keyboard.
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Keyboard, Pressable, StyleSheet, Text, ToastAndroid, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { creditText, onCreditsChange } from './credits';
import type { Thumb as ThumbData } from './thumbs';

export const C = {
  blue: '#0b8bf5',
  bg: '#f3f5f9',
  card: '#ffffff',
  ink: '#0e1726',
  mute: '#5b6678',
  line: '#dfe4ec',
  cyan: '#00e5ff',
  yellow: '#ffe27a',
};

export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}

// Phone ka back button / swipe back:
//  - Home par: 2 baar dabane par hi app band hoti hai
//  - Chat/Image/Video par: seedha Home tab par aata hai
export function useBackToHome(isHome: boolean) {
  const router = useRouter();
  const last = useRef(0);
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!isHome) {
          router.navigate('/home' as any);
          return true;
        }
        const now = Date.now();
        if (now - last.current < 2000) return false; // doosri baar: app band
        last.current = now;
        ToastAndroid.show('Bahar jaane ke liye dobara back dabao', ToastAndroid.SHORT);
        return true;
      });
      return () => sub.remove();
    }, [isHome, router])
  );
}

// Thumbnail: pehle rang-wala card (hamesha dikhta hai), internet ki photo mile to uske upar.
export function Thumb({ item, w, h, children }: { item: ThumbData; w: number; h: number; children?: ReactNode }) {
  const [ok, setOk] = useState(false);
  return (
    <View style={{ width: w, height: h, borderRadius: 12, overflow: 'hidden', backgroundColor: item.c1 }}>
      <View style={{ position: 'absolute', left: -w * 0.25, top: h * 0.05, width: w * 1.1, height: w * 1.1, borderRadius: w, backgroundColor: item.c2, opacity: 0.6 }} />
      <View style={{ position: 'absolute', right: -w * 0.3, top: h * 0.45, width: w * 0.9, height: w * 0.9, borderRadius: w, backgroundColor: item.c3, opacity: 0.7 }} />
      {item.remote ? (
        <Image
          source={{ uri: item.remote }}
          style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: ok ? 1 : 0 }}
          resizeMode="cover"
          onLoad={() => setOk(true)}
        />
      ) : null}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 44, backgroundColor: 'rgba(0,0,0,0.3)' }} />
      <Text style={{ position: 'absolute', left: 8, bottom: 6, color: '#fff', fontWeight: '700', fontSize: 13 }}>{item.title}</Text>
      {children}
    </View>
  );
}

export function CreditChip() {
  const [txt, setTxt] = useState('');
  useEffect(() => {
    let on = true;
    const load = () => creditText().then((t) => on && setTxt(t));
    load();
    const off = onCreditsChange(load);
    const id = setInterval(load, 30000);
    return () => { on = false; off(); clearInterval(id); };
  }, []);
  return <Text style={s.chip}>{txt}</Text>;
}

export function Header({ title, back }: { title: string; back?: boolean }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[s.bar, { paddingTop: insets.top + 10 }]}>
      <StatusBar style="light" />
      {back ? (
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Wapas">
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </Pressable>
      ) : null}
      <Text style={s.title}>{title}</Text>
      <View style={{ flex: 1 }} />
      <CreditChip />
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.pillBtn, on && s.pillOn]}>
      <Text style={[s.pillTxt, on && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function BigButton({ label, onPress, busy }: { label: string; onPress: () => void; busy?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={busy} style={[s.big, busy && { opacity: 0.6 }]}>
      <Text style={s.bigTxt}>{busy ? 'Ruko...' : label}</Text>
    </Pressable>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={s.row}>{children}</View>;
}

const s = StyleSheet.create({
  bar: { backgroundColor: C.blue, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 24, fontWeight: '800' },
  chip: { color: '#fff', fontSize: 12, backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  pillBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#e7ebf2' },
  pillOn: { backgroundColor: C.blue },
  pillTxt: { color: C.ink, fontWeight: '600', fontSize: 13 },
  big: { backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  bigTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
