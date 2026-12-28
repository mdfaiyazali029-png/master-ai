// master-ai/app/(tabs)/home.tsx
// Plain Image + Video sections, har ek ke saath "See All". Koi bada banner / "Master ko kaam do" box nahi.
import { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomSpace } from '../../lib/space';
import { safePush } from '../../lib/nav';
import SafeVideo from '../../lib/SafeVideo';

// Apne asli content se badal lena
const IMAGES = [
  { id: 'i1', title: 'Poster' },
  { id: 'i2', title: 'Logo' },
  { id: 'i3', title: 'Portrait' },
  { id: 'i4', title: 'Product' },
];
const VIDEOS = [
  { id: 'v1', title: 'Sample 1', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
  { id: 'v2', title: 'Sample 2', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' },
];

function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll: () => void }) {
  return (
    <View style={s.header}>
      <Text style={s.title}>{title}</Text>
      <Pressable onPress={onSeeAll} hitSlop={10}>
        <Text style={s.seeAll}>See All</Text>
      </Pressable>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottom = useBottomSpace();
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: bottom }}>
        <SectionHeader title="Image" onSeeAll={() => safePush(router, '/(tabs)/image')} />
        <FlatList
          horizontal
          data={IMAGES}
          keyExtractor={(i) => i.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.strip}
          renderItem={({ item }) => (
            <Pressable style={s.tile} onPress={() => safePush(router, '/(tabs)/image')}>
              <Ionicons name="image" size={32} color="#0b8bf5" />
              <Text style={s.tileText}>{item.title}</Text>
            </Pressable>
          )}
        />

        <SectionHeader title="Video" onSeeAll={() => safePush(router, '/(tabs)/video')} />
        <FlatList
          horizontal
          data={VIDEOS}
          keyExtractor={(v) => v.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.strip}
          renderItem={({ item }) => (
            <Pressable style={s.tile} onPress={() => setPlaying(item.url)}>
              <Ionicons name="play-circle" size={36} color="#0b8bf5" />
              <Text style={s.tileText}>{item.title}</Text>
            </Pressable>
          )}
        />
      </ScrollView>

      <Modal visible={!!playing} animationType="fade" onRequestClose={() => setPlaying(null)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <Pressable onPress={() => setPlaying(null)} style={[s.close, { top: insets.top + 12 }]} hitSlop={12}>
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
          {playing ? <SafeVideo key={playing} url={playing} /> : null}
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 8, marginBottom: 10 },
  title: { fontSize: 20, fontWeight: '700' },
  seeAll: { color: '#0b8bf5', fontSize: 15, fontWeight: '600' },
  strip: { paddingHorizontal: 16, gap: 12, paddingBottom: 12 },
  tile: { width: 120, height: 120, borderRadius: 16, backgroundColor: '#eef6ff', alignItems: 'center', justifyContent: 'center' },
  tileText: { marginTop: 8, fontSize: 14 },
  close: { position: 'absolute', right: 16, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, padding: 6 },
});
