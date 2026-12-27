// master-ai/app/index.tsx  (SAFE version)
// Startup par kuch bhi throw nahi karega. Session padhna try/catch + 3 sec timeout ke andar.
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';

export default function Index() {
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      let next = '/welcome';
      try {
        // require yahin, taaki AsyncStorage ka koi import-time error bhi pakda jaaye
        const { loadSession } = require('../lib/session');
        const s: any = await Promise.race([
          loadSession(),
          new Promise((resolve) => setTimeout(() => resolve(null), 3000)),
        ]);
        if (s && s.welcomeDone) next = '/(tabs)/home';
      } catch {
        // kuch bhi galat ho: welcome screen par bhej do
      }
      if (alive) setTarget(next);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!target) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#0b8bf5" />
      </View>
    );
  }
  return <Redirect href={target as any} />;
}
