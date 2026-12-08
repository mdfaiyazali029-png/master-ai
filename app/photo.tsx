// Photo edit: photo chuno + hukum likho -> AI nayi/edit hui photo banata hai.
// (Video edit / animation abhi nahi: uske liye alag paid service chahiye.)
import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { BigButton, C, Chip, Header } from '../lib/ui';
import { editPhoto, type Pic } from '../lib/ai';
import { refundCredit, spendCredit } from '../lib/credits';

const IDEAS = [
  'Background saaf white kar do',
  'Isse offer poster jaisa bana do',
  'Cartoon / animation style mein badlo',
  'Roshni aur colour behtar karo',
];

export default function PhotoScreen() {
  const [src, setSrc] = useState<{ uri: string; b64: string; mime: string } | null>(null);
  const [text, setText] = useState('');
  const [out, setOut] = useState<Pic | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const choose = async () => {
    setErr('');
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.6 });
      if (r.canceled || !r.assets?.[0]?.base64) return;
      const a = r.assets[0];
      setSrc({ uri: a.uri, b64: a.base64 as string, mime: a.mimeType || 'image/jpeg' });
      setOut(null);
    } catch (e: any) {
      setErr('Photo nahi chuni ja saki: ' + String(e?.message ?? e));
    }
  };

  const go = async () => {
    if (!src) { setErr('Pehle photo chuno.'); return; }
    const p = text.trim();
    if (!p) { setErr('Likho kya badalna hai.'); return; }
    if (!(await spendCredit())) { setErr('Credit khatam ho gaye. Thodi der baad aao.'); return; }
    setErr(''); setBusy(true); setOut(null);
    try {
      setOut(await editPhoto(src.b64, src.mime, p));
    } catch (e: any) {
      await refundCredit();
      setErr('Edit nahi hua (credit wapas): ' + String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.root}>
      <Header title="Photo edit" back />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <BigButton label={src ? 'Doosri photo chuno' : 'Photo chuno'} onPress={choose} />
        {src ? <Image source={{ uri: src.uri }} style={s.pic} resizeMode="contain" /> : null}
        <View style={s.chips}>
          {IDEAS.map((x) => <Chip key={x} label={x} onPress={() => setText(x)} />)}
        </View>
        <TextInput style={s.input} value={text} onChangeText={setText} placeholder="Kya badalna hai?" multiline />
        <BigButton label="Edit karo (1 credit)" onPress={go} busy={busy} />
        {err ? <Text style={s.err}>{err}</Text> : null}
        {busy ? <View style={s.wait}><ActivityIndicator color={C.blue} /><Text style={s.hint}>Photo staff kaam kar raha hai...</Text></View> : null}
        {out ? (
          <>
            <Text style={s.tool}>Kaam kisne kiya: {out.tool}</Text>
            <Image source={{ uri: out.uri }} style={s.pic} resizeMode="contain" />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  pic: { width: '100%', aspectRatio: 1, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { minHeight: 70, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, fontSize: 15, textAlignVertical: 'top' },
  err: { color: '#c0392b' },
  wait: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  tool: { color: C.blue, fontWeight: '700' },
  hint: { color: C.mute, fontSize: 12 },
});
