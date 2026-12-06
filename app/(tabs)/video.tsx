// Video: free mein seedhi video banana abhi mumkin nahi, isliye yeh AI video ka
// tayyar prompt + shot list banata hai jo kisi bhi video tool mein daal sakte ho.
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BigButton, C, Header, useBackToHome } from '../../lib/ui';
import { VIDEO_THUMBS } from '../../lib/thumbs';
import { askAI } from '../../lib/ai';
import { spendCredit } from '../../lib/credits';

const SYSTEM =
  'You are a video prompt engineer. For the idea the user gives, reply in this format only: ' +
  '1) PROMPT: one paragraph in English, ready to paste into any text-to-video tool. ' +
  '2) SHOTS: a list of 5 shots with duration in seconds. ' +
  '3) CAPTION: one short caption in Hinglish with 3 hashtags.';

export default function VideoScreen() {
  useBackToHome(false);
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { if (prompt) setText(String(prompt)); }, [prompt]);

  const go = async () => {
    const p = text.trim();
    if (!p) { setErr('Pehle video ka idea likho.'); return; }
    if (!(await spendCredit())) { setErr('Credit khatam ho gaye. Thodi der baad aao.'); return; }
    setErr(''); setBusy(true); setOut('');
    try {
      setOut(await askAI([{ role: 'user', content: p }], SYSTEM));
    } catch {
      setErr('Nahi ban paya. Internet dekho aur dobara koshish karo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.root}>
      <Header title="Video generate" />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Text style={s.note}>
          Abhi seedhi video nahi banti. Yahan AI aapki video ka tayyar prompt aur shot list banata hai.
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {VIDEO_THUMBS.map((x) => (
            <Pressable key={x.title} style={s.tile} onPress={() => setText(x.prompt)}>
              <Image source={{ uri: x.uri }} style={s.img} />
              <View style={s.play}><Ionicons name="play" size={20} color="#fff" /></View>
              <Text style={s.cap}>{x.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <TextInput
          style={s.input}
          value={text}
          onChangeText={setText}
          placeholder="Video ka idea likho"
          multiline
        />
        <BigButton label="Video prompt banao" onPress={go} busy={busy} />
        {err ? <Text style={s.err}>{err}</Text> : null}
        {out ? (
          <View style={s.card}>
            <Text selectable style={s.outTxt}>{out}</Text>
          </View>
        ) : null}
        {out ? <BigButton label="Share karo" onPress={() => Share.share({ message: out })} /> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12, paddingBottom: 130 },
  note: { color: C.mute, fontSize: 13 },
  tile: { width: 96, height: 128, borderRadius: 12, overflow: 'hidden' },
  img: { width: '100%', height: '100%' },
  play: { position: 'absolute', top: 44, left: 30, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  cap: { position: 'absolute', left: 8, bottom: 6, color: '#fff', fontWeight: '700', fontSize: 12 },
  input: { minHeight: 90, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, fontSize: 15, textAlignVertical: 'top' },
  err: { color: '#c0392b' },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14 },
  outTxt: { color: C.ink, fontSize: 14, lineHeight: 21 },
});
