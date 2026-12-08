// Editor: apna likha hua text AI se sudharwao, chhota/lamba karwao ya anuvad karwao.
import { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BigButton, C, Chip, Header, Row } from '../lib/ui';
import { askAI } from '../lib/ai';
import { refundCredit, spendCredit } from '../lib/credits';

const ACTIONS: { label: string; system: string }[] = [
  { label: 'Sudharo', system: 'Fix spelling, grammar and clarity. Keep the same language and meaning. Reply with only the improved text.' },
  { label: 'Chhota karo', system: 'Shorten the text to about half while keeping the meaning. Same language. Reply with only the text.' },
  { label: 'Lamba karo', system: 'Expand the text with useful detail. Same language. Reply with only the text.' },
  { label: 'Hindi mein', system: 'Translate to natural Hindi (Devanagari). Reply with only the translation.' },
  { label: 'English mein', system: 'Translate to natural English. Reply with only the translation.' },
  { label: 'Caption banao', system: 'Write 3 short catchy social media captions with hashtags for this text. Same language.' },
];

export default function EditorScreen() {
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();
  const [act, setAct] = useState(0);
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { if (prompt) setText(String(prompt)); }, [prompt]);

  const go = async () => {
    const p = text.trim();
    if (!p) { setErr('Pehle text likho ya paste karo.'); return; }
    if (!(await spendCredit())) { setErr('Credit khatam ho gaye. Thodi der baad aao.'); return; }
    setErr(''); setBusy(true); setOut('');
    try {
      setOut(await askAI([{ role: 'user', content: p }], ACTIONS[act].system));
    } catch (e: any) {
      await refundCredit();
      setErr('Nahi ban paya (credit wapas): ' + String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.root}>
      <Header title="Editor" back />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Row>
          {ACTIONS.map((a, i) => <Chip key={a.label} label={a.label} on={i === act} onPress={() => setAct(i)} />)}
        </Row>
        <TextInput
          style={s.input}
          value={text}
          onChangeText={setText}
          placeholder="Apna text yahan likho ya paste karo"
          multiline
        />
        <BigButton label={ACTIONS[act].label} onPress={go} busy={busy} />
        {err ? <Text style={s.err}>{err}</Text> : null}
        {out ? <View style={s.card}><Text selectable style={s.outTxt}>{out}</Text></View> : null}
        {out ? <BigButton label="Share / copy karo" onPress={() => Share.share({ message: out })} /> : null}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  input: { minHeight: 140, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 14, padding: 12, fontSize: 15, textAlignVertical: 'top' },
  err: { color: '#c0392b' },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14 },
  outTxt: { color: C.ink, fontSize: 15, lineHeight: 22 },
});
      
