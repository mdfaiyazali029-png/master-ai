// master-ai/lib/GmailAccounts.tsx
// Welcome screen ke liye: kam se kam 3 accounts + "See All".
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export type Account = { email: string; name?: string };

type Props = {
  accounts: Account[];
  onSelect: (a: Account) => void;
  minVisible?: number;
};

export default function GmailAccounts({ accounts, onSelect, minVisible = 3 }: Props) {
  const [all, setAll] = useState(false);
  const list = Array.isArray(accounts) ? accounts : [];
  const shown = all ? list : list.slice(0, minVisible);

  if (list.length === 0) return null;

  return (
    <View style={s.box}>
      <Text style={s.title}>Gmail account chuno</Text>
      {shown.map((a) => (
        <Pressable key={a.email} style={s.row} onPress={() => onSelect(a)}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{(a.name || a.email || '?').charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            {!!a.name && <Text style={s.name}>{a.name}</Text>}
            <Text style={s.email} numberOfLines={1}>{a.email}</Text>
          </View>
        </Pressable>
      ))}
      {list.length > minVisible && (
        <Pressable onPress={() => setAll((v) => !v)} style={s.more}>
          <Text style={s.moreText}>{all ? 'Kam dikhao' : 'See All (' + list.length + ')'}</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { width: '100%' },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#0b8bf5', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  name: { fontSize: 15, fontWeight: '600' },
  email: { fontSize: 13, color: '#555' },
  more: { paddingVertical: 12, alignItems: 'center' },
  moreText: { color: '#0b8bf5', fontWeight: '600' },
});
