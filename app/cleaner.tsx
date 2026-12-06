// Cleaner: app ka apna saved data saaf karo (chat history). Phone ki baaki files ko nahi chhuta.
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BigButton, C, Header } from '../lib/ui';
import { CHAT_KEY } from '../lib/ai';
import { logout } from '../lib/session';

export default function CleanerScreen() {
  const router = useRouter();
  const [chatCount, setChatCount] = useState(0);
  const [done, setDone] = useState('');

  const load = useCallback(() => {
    AsyncStorage.getItem(CHAT_KEY)
      .then((v) => setChatCount(v ? JSON.parse(v).length : 0))
      .catch(() => setChatCount(0));
  }, []);
  useFocusEffect(load);

  const clearChat = () =>
    Alert.alert('Chat history saaf karein?', 'Saare purane messages hat jayenge.', [
      { text: 'Nahi', style: 'cancel' },
      {
        text: 'Haan, saaf karo',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(CHAT_KEY).catch(() => {});
          setChatCount(0);
          setDone('Chat history saaf ho gayi.');
        },
      },
    ]);

  const clearAll = () =>
    Alert.alert('Sab saaf karke logout?', 'Login aur saved data dono hat jayenge.', [
      { text: 'Nahi', style: 'cancel' },
      {
        text: 'Haan',
        style: 'destructive',
        onPress: async () => {
          await logout();
          await AsyncStorage.removeItem(CHAT_KEY).catch(() => {});
          router.replace('/');
        },
      },
    ]);

  return (
    <View style={s.root}>
      <Header title="Cleaner" back />
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.card}>
          <Text style={s.big}>{chatCount}</Text>
          <Text style={s.mute}>chat messages saved hain</Text>
        </View>
        <BigButton label="Chat history saaf karo" onPress={clearChat} />
        <BigButton label="Sab saaf karo aur logout" onPress={clearAll} />
        {done ? <Text style={s.ok}>{done}</Text> : null}
        <Text style={s.mute}>Yeh sirf Master AI ka apna data saaf karta hai.</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 20, alignItems: 'center' },
  big: { fontSize: 44, fontWeight: '800', color: C.blue },
  mute: { color: C.mute, fontSize: 13, textAlign: 'center' },
  ok: { color: '#1b8f4a', fontWeight: '600', textAlign: 'center' },
});
