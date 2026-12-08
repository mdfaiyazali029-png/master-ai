// Home: Master ko kaam do, Image/Video thumbnails (video dabane par chalta hai), Code, Tools.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, Header, Thumb, useBackToHome } from '../../lib/ui';
import { IMAGE_THUMBS, VIDEO_THUMBS } from '../../lib/thumbs';
import { routeTask, SHOP_TASKS } from '../../lib/master';
import { VideoModal } from '../../lib/VideoModal';

const TOOLS: { name: string; icon: keyof typeof Ionicons.glyphMap; to: string }[] = [
  { name: 'Chat', icon: 'chatbubble-ellipses', to: '/chat' },
  { name: 'Image', icon: 'image', to: '/image' },
  { name: 'Video', icon: 'videocam', to: '/video' },
  { name: 'Code', icon: 'code-slash', to: '/code' },
  { name: 'Editor', icon: 'create', to: '/editor' },
  { name: 'Photo edit', icon: 'color-wand', to: '/photo' },
  { name: 'Cleaner', icon: 'sparkles', to: '/cleaner' },
  { name: 'Aur', icon: 'ellipsis-horizontal', to: '/more' },
];

export default function Home() {
  useBackToHome(true);
  const router = useRouter();
  const [cmd, setCmd] = useState('');
  const [video, setVideo] = useState<string | null>(null);

  const go = (to: string, prompt?: string) =>
    router.push((prompt ? { pathname: to, params: { prompt } } : to) as any);

  const giveTask = () => {
    if (!cmd.trim()) return;
    const r = routeTask(cmd);
    setCmd('');
    go(r.to, r.prompt);
  };

  return (
    <View style={s.root}>
      <Header title="Master AI" />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <View style={s.master}>
          <Text style={s.masterH}>Master ko kaam do</Text>
          <View style={s.cmdRow}>
            <TextInput
              style={s.cmdInput}
              value={cmd}
              onChangeText={setCmd}
              placeholder="Jaise: Diwali offer ka poster banao"
              onSubmitEditing={giveTask}
              returnKeyType="go"
            />
            <Pressable style={s.cmdBtn} onPress={giveTask} accessibilityLabel="Kaam do">
              <Ionicons name="arrow-forward" size={22} color="#fff" />
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {SHOP_TASKS.map((t) => (
              <Pressable key={t.label} style={s.task} onPress={() => go(t.to, t.prompt)}>
                <Text style={s.taskTxt}>{t.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <Text style={[s.pill, { backgroundColor: C.yellow, color: '#4a3600' }]}>Image generate</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
          {IMAGE_THUMBS.map((x) => (
            <Pressable key={x.title} onPress={() => go('/image', x.prompt)}>
              <Thumb item={x} w={112} h={150} />
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[s.pill, { backgroundColor: C.cyan, color: '#0a2a8a' }]}>Video generate</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
          {VIDEO_THUMBS.map((x) => (
            <Pressable key={x.title} onPress={() => (x.video ? setVideo(x.video) : go('/video', x.prompt))}>
              <Thumb item={x} w={112} h={150}>
                <View style={s.play}><Ionicons name="play" size={22} color="#fff" /></View>
              </Thumb>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={s.hint}>Video dabao to sample preview chalega. Apni video ka prompt banane ke liye Video tab kholo.</Text>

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
      <VideoModal uri={video} onClose={() => setVideo(null)} />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, paddingBottom: 130 },
  master: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 14, gap: 10 },
  masterH: { fontSize: 17, fontWeight: '800', color: C.ink },
  cmdRow: { flexDirection: 'row', gap: 8 },
  cmdInput: { flex: 1, borderWidth: 1, borderColor: C.line, backgroundColor: C.bg, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  cmdBtn: { width: 46, borderRadius: 14, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  task: { backgroundColor: '#e7f1ff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  taskTxt: { color: '#0a4fa8', fontWeight: '600', fontSize: 13 },
  pill: { textAlign: 'center', fontSize: 22, fontWeight: '800', paddingVertical: 6, borderRadius: 999, marginTop: 16, marginBottom: 10, overflow: 'hidden' },
  row: { gap: 10 },
  play: { position: 'absolute', top: 54, left: 38, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  hint: { color: C.mute, fontSize: 12, marginTop: 8 },
  code: { backgroundColor: '#0b1730', borderRadius: 12, padding: 14, gap: 8 },
  codeTxt: { color: '#8be9a8', fontFamily: 'monospace', fontSize: 13, lineHeight: 20 },
  codeHint: { color: '#8aa0c8', fontSize: 12 },
  section: { fontSize: 20, fontWeight: '800', marginTop: 20, marginBottom: 10, color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tool: { width: '22.5%', backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.line },
  toolTxt: { fontSize: 12, fontWeight: '600', color: C.ink },
});
