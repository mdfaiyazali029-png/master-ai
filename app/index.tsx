// master-ai/app/index.tsx  (TEMPORARY DEBUG version)
// Koi lib import nahi, koi redirect nahi. Sirf yeh dekhna hai ki app khulti hai ya nahi.
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

export default function Index() {
  const router = useRouter();

  const go = (path: string) => {
    try {
      router.push(path as any);
    } catch (e) {
      console.error('nav failed', e);
    }
  };

  const Btn = ({ label, path }: { label: string; path: string }) => (
    <Pressable
      onPress={() => go(path)}
      style={{ backgroundColor: '#0b8bf5', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, marginTop: 14 }}
    >
      <Text style={{ color: '#fff', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 32, fontWeight: '700' }}>Debug OK</Text>
      <Btn label="Welcome kholo" path="/welcome" />
      <Btn label="Tabs kholo" path="/(tabs)/home" />
    </View>
  );
}
