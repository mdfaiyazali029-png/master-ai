// Code generate: batao kya chahiye, AI code likhega.
import { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BigButton, C, Chip, Header, Row } from '../lib/ui';
import { askAI } from '../lib/ai';
import { refundCredit, spendCredit } from '../lib/credits';

const LANGS = ['JavaScript', 'Python', 'HTML + CSS', 'Kotlin', 'SQL'];

export default function CodeScreen() {
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();
  const [lang, setLang] = useState(LANGS[0]);
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { if (prompt) setText(String(prompt)); }, [prompt]);

  const go = async () => {
    const p = text.trim();
    if (!p) { setErr('Pehle likho kaisa code chahiye.'); return; }
    if (!(await spendCredit())) { setErr('Credit khatam ho gaye. Thodi der baad aao.'); return; }
    setErr(''); setBusy(true); setOut('');
    try {
      const sys = `You are a coding assistant. Write ${lang} code for the request. Reply with only the code and short comments. No long explanation.`;
      setOut(await askAI([{ role: 'user', content: p }], sys));
    } catch (e: any) {
      await refundCredit();
      setErr('Nahi ban paya (credit wapas): ' + String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.root}>
      <Header title="Code generate" back />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Row>
          {LANGS.map((l) => <Chip key={l} label={l} on={l === lang} onPress={() => setLang(l)} />)}
        </Row>
        <TextInput
          style={s.input}
          value={text}
          onChangeText={setText}
          placeholder="Jaise: ek calculator function jo do number jode"
          multiline
        />
        <BigButton label="Code banao" onPress={go} busy={busy} />
        {err ? <Text style={s.err}>{err}</Text> : null}
        {out ? (
          <ScrollView horizontal style={s.code}>
            <Text selectable style={s.codeTxt}>{out}</Text>
          </ScrollView>
        ) : null}
        {out ? <BigButton label="Share / copy karo" onPress={() => Share.share({ message: out })} /> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  input: { minHeight: 90, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, fontSize: 15, textAlignVertical: 'top' },
  err: { color: '#c0392b' },
  code: { backgroundColor: '#0b1730', borderRadius: 12, padding: 14 },
  codeTxt: { color: '#8be9a8', fontFamily: 'monospace', fontSize: 13, lineHeight: 20 },
});
    
