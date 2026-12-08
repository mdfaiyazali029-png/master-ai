// Chat: AI se baat. Aakhri 30 messages phone mein rehte hain.
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { C, Header, useBackToHome, useKeyboardOpen } from '../../lib/ui';
import { askAI, CHAT_KEY, type Msg } from '../../lib/ai';
import { refundCredit, spendCredit } from '../../lib/credits';

const SYSTEM = 'Tum Master AI ho, ek madadgaar AI. User jis bhasha mein likhe (Hindi, Hinglish ya English) usi mein chhota aur saaf jawab do.';

export default function Chat() {
  useBackToHome(false);
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatList<Msg>>(null);
  const kb = useKeyboardOpen();

  useEffect(() => {
    AsyncStorage.getItem(CHAT_KEY).then((v) => { if (v) setMsgs(JSON.parse(v)); }).catch(() => {});
  }, []);

  useEffect(() => { if (prompt) setText(String(prompt)); }, [prompt]);

  const save = (m: Msg[]) => {
    const keep = m.slice(-30);
    setMsgs(keep);
    AsyncStorage.setItem(CHAT_KEY, JSON.stringify(keep)).catch(() => {});
    return keep;
  };

  const send = async () => {
    const t = text.trim();
    if (!t || busy) return;
    if (!(await spendCredit())) {
      save([...msgs, { role: 'assistant', content: 'Credit khatam ho gaye. Upar likha samay beetne par dobara milenge.' }]);
      return;
    }
    setText('');
    setBusy(true);
    const next = save([...msgs, { role: 'user', content: t }]);
    try {
      const reply = await askAI(next.slice(-8), SYSTEM);
      save([...next, { role: 'assistant', content: reply || '(khaali jawab)' }]);
    } catch (e: any) {
      await refundCredit();
      save([...next, { role: 'assistant', content: 'Jawab nahi aaya (credit wapas): ' + String(e?.message ?? e) }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[s.root, { paddingBottom: kb ? 0 : 96 }]}>
      <Header title="Chat" />
      <FlatList
        ref={list}
        data={msgs}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={s.list}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={<Text style={s.empty}>Namaste! Main Master AI hun. Kuch bhi poochho.</Text>}
        renderItem={({ item }) => (
          <View style={[s.bubble, item.role === 'user' ? s.me : s.ai]}>
            <Text style={item.role === 'user' ? s.meTxt : s.aiTxt} selectable>{item.content}</Text>
          </View>
        )}
      />
      {busy ? <Text style={s.typing}>AI likh raha hai...</Text> : null}
      <View style={s.compose}>
        <TextInput
          style={s.input}
          value={text}
          onChangeText={setText}
          placeholder="Kuch bhi poochho..."
          multiline
        />
        <Pressable style={[s.send, (!text.trim() || busy) && { opacity: 0.5 }]} onPress={send}>
          <Ionicons name="send" size={20} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  list: { padding: 14, gap: 8, flexGrow: 1 },
  empty: { textAlign: 'center', color: C.mute, marginTop: 40 },
  bubble: { maxWidth: '84%', padding: 10, borderRadius: 16 },
  me: { alignSelf: 'flex-end', backgroundColor: C.blue, borderBottomRightRadius: 4 },
  ai: { alignSelf: 'flex-start', backgroundColor: '#e7ebf2', borderBottomLeftRadius: 4 },
  meTxt: { color: '#fff', fontSize: 15 },
  aiTxt: { color: C.ink, fontSize: 15 },
  typing: { color: C.mute, fontSize: 12, paddingHorizontal: 16, paddingBottom: 4 },
  compose: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line },
  input: { flex: 1, maxHeight: 110, borderWidth: 1, borderColor: C.line, backgroundColor: C.bg, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 15 },
  send: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
});
