// Image: Master AI "Image staff" ko kaam deta hai aur 3 options dikhata hai.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BigButton, C, Header, useBackToHome } from '../../lib/ui';
import { generateImages, type Pic } from '../../lib/ai';
import { refundCredit, spendCredit } from '../../lib/credits';

const N = 3;

export default function ImageScreen() {
  useBackToHome(false);
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();
  const [text, setText] = useState('');
  const [pics, setPics] = useState<Pic[]>([]);
  const [pick, setPick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { if (prompt) setText(String(prompt)); }, [prompt]);

  const go = async () => {
    const p = text.trim();
    if (!p) { setErr('Pehle likho kaisi image chahiye.'); return; }
    if (!(await spendCredit(N))) { setErr(`Is kaam ke liye ${N} credit chahiye. Abhi utne bache nahi.`); return; }
    setErr(''); setLoading(true); setPics([]); setPick(0);
    try {
      setPics(await generateImages(p, N));
    } catch (e: any) {
      await refundCredit(N);
      setErr('Image nahi bani (credit wapas): ' + String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <Header title="Image generate" />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <TextInput
          style={s.input}
          value={text}
          onChangeText={setText}
          placeholder="Jaise: baarish mein chai ki dukaan"
          multiline
        />
        <BigButton label={`${N} options banao (${N} credit)`} onPress={go} busy={loading} />
        {err ? <Text style={s.err}>{err}</Text> : null}
        {loading ? (
          <View style={s.wait}>
            <ActivityIndicator color={C.blue} />
            <Text style={s.hint}>Image staff kaam kar raha hai...</Text>
          </View>
        ) : null}
        {pics.length ? (
          <>
            <Text style={s.tool}>Kaam kisne kiya: {pics[0].tool}</Text>
            <View style={s.big}><Image source={{ uri: pics[pick].uri }} style={s.pic} resizeMode="contain" /></View>
            <View style={s.row}>
              {pics.map((x, i) => (
                <Pressable key={i} onPress={() => setPick(i)} style={[s.tile, i === pick && s.tileOn]}>
                  <Image source={{ uri: x.uri }} style={s.pic} />
                </Pressable>
              ))}
            </View>
            <Text style={s.hint}>Option {pick + 1} dikh raha hai. Dusre par tap karke badlo.</Text>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12, paddingBottom: 130 },
  input: { minHeight: 90, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, fontSize: 15, textAlignVertical: 'top' },
  err: { color: '#c0392b' },
  wait: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  tool: { color: C.blue, fontWeight: '700' },
  big: { width: '100%', aspectRatio: 1, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, aspectRatio: 1, borderRadius: 10, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  tileOn: { borderColor: C.blue },
  pic: { width: '100%', height: '100%' },
  hint: { color: C.mute, fontSize: 12 },
});
