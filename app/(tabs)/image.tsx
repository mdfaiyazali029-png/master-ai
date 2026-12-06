// Image generate: likho, image banao, share karo.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BigButton, C, Header, useBackToHome } from '../../lib/ui';
import { imageUrl } from '../../lib/ai';
import { spendCredit } from '../../lib/credits';

export default function ImageScreen() {
  useBackToHome(false);
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();
  const [text, setText] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { if (prompt) setText(String(prompt)); }, [prompt]);

  const go = async () => {
    const p = text.trim();
    if (!p) { setErr('Pehle likho kaisi image chahiye.'); return; }
    if (!(await spendCredit())) { setErr('Credit khatam ho gaye. Thodi der baad aao.'); return; }
    setErr('');
    setLoading(true);
    setUrl(imageUrl(p));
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
        <BigButton label="Image banao" onPress={go} busy={loading} />
        {err ? <Text style={s.err}>{err}</Text> : null}
        <View style={s.out}>
          {url ? (
            <Image
              source={{ uri: url }}
              style={s.pic}
              onLoad={() => setLoading(false)}
              onError={() => { setLoading(false); setUrl(null); setErr('Image nahi bani. Internet dekho ya thodi der baad koshish karo.'); }}
            />
          ) : (
            <Text style={s.hint}>Yahan image dikhegi</Text>
          )}
          {loading ? <View style={s.spin}><ActivityIndicator size="large" color={C.blue} /></View> : null}
        </View>
        {url && !loading ? <BigButton label="Share karo" onPress={() => Share.share({ message: url })} /> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12, paddingBottom: 130 },
  input: { minHeight: 90, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, fontSize: 15, textAlignVertical: 'top' },
  err: { color: '#c0392b' },
  out: { width: '100%', aspectRatio: 1, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  pic: { width: '100%', height: '100%' },
  hint: { color: C.mute },
  spin: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.7)' },
});
