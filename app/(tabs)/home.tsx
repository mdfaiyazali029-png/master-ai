// Home: Image cards, Video cards, Code, Tools. Har card/button par asli screen khulti hai.
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, Header } from '../../lib/ui';
import { IMAGE_THUMBS, VIDEO_THUMBS } from '../../lib/thumbs';

const TOOLS: { name: string; icon: keyof typeof Ionicons.glyphMap; to: string }[] = [
  { name: 'Chat', icon: 'chatbubble-ellipses', to: '/chat' },
  { name: 'Image', icon: 'image', to: '/image' },
  { name: 'Video', icon: 'videocam', to: '/video' },
  { name: 'Code', icon: 'code-slash', to: '/code' },
  { name: 'Editor', icon: 'create', to: '/editor' },
  { name: 'Cleaner', icon: 'sparkles', to: '/cleaner' },
  { name: 'Aur', icon: 'ellipsis-horizontal', to: '/more' },
];

export default function Home() {
  const router = useRouter();
  const go = (to: string, prompt?: string) =>
    router.push((prompt ? { pathname: to, params: { prompt } } : to) as any);

  return (
    <View style={s.root}>
      <Header title="Master AI" />
      <ScrollView contentContainerStyle={s.body}>
        <Text style={[s.pill, { backgroundColor: C.yellow, color: '#4a3600' }]}>Image generate</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
          {IMAGE_THUMBS.map((x) => (
            <Pressable key={x.title} style={s.tile} onPress={() => go('/image', x.prompt)}>
              <Image source={{ uri: x.uri }} style={s.img} />
              <Text style={s.cap}>{x.title}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[s.pill, { backgroundColor: C.cyan, color: '#0a2a8a' }]}>Video generate</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
          {VIDEO_THUMBS.map((x) => (
            <Pressable key={x.title} style={s.tile} onPress={() => go('/video', x.prompt)}>
              <Image source={{ uri: x.uri }} style={s.img} />
              <View style={s.play}><Ionicons name="play" size={22} color="#fff" /></View>
              <Text style={s.cap}>{x.title}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[s.pill, { backgroundColor: '#fff', color: '#000', borderWidth: 1, borderColor: C.line }]}>
          Code generate
        </Text>
        <Pressable style={s.code} onPress={() => go('/code')}>
          <Text style={s.codeTxt}>{'function greet(name) {\n  return `Namaste, ${name}!`;\n}'}</Text>
          <Text style={s.codeHint}>Code likhwane ke liye dabao</Text>
        </Pressable>

        <Text style={s.section}>Tools</Text>
        <View style={s.grid}>
          {TOOLS.map((t) => (
            <Pressable key={t.name} style={s.tool} onPress={() => go(t.to)}>
              <Ionicons name={t.icon} size={26} color={C.blue} />
              <Text style={s.toolTxt}>{t.name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, paddingBottom: 130 },
  pill: { textAlign: 'center', fontSize: 22, fontWeight: '800', paddingVertical: 6, borderRadius: 999, marginTop: 14, marginBottom: 10, overflow: 'hidden' },
  row: { gap: 10 },
  tile: { width: 112, height: 150, borderRadius: 12, overflow: 'hidden', backgroundColor: '#ccd' },
  img: { width: '100%', height: '100%' },
  cap: { position: 'absolute', left: 8, bottom: 6, color: '#fff', fontWeight: '700', fontSize: 13 },
  play: { position: 'absolute', top: 54, left: 38, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  code: { backgroundColor: '#0b1730', borderRadius: 12, padding: 14, gap: 8 },
  codeTxt: { color: '#8be9a8', fontFamily: 'monospace', fontSize: 13, lineHeight: 20 },
  codeHint: { color: '#8aa0c8', fontSize: 12 },
  section: { fontSize: 20, fontWeight: '800', marginTop: 20, marginBottom: 10, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tool: { width: '22.5%', backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.line },
  toolTxt: { fontSize: 12, fontWeight: '600', color: C.ink },
});
