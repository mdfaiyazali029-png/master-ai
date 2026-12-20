// master-ai/app/(tabs)/_layout.tsx
// Build-safe: koi ../../lib/ import nahi. Tabs: Home, Chat, Image, Video.
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ICONS: Record<string, { icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  home: { icon: 'home', label: 'Home' },
  chat: { icon: 'chatbubble-ellipses', label: 'Chat' },
  image: { icon: 'image', label: 'Image' },
  video: { icon: 'play-circle', label: 'Video' },
};

// lib/ui se alag, yahin define (missing-file error se bachne ke liye)
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

function GlassBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const kb = useKeyboardOpen();
  if (kb) return null; // keyboard khulte hi bar hat jaye

  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 8) + 16 }]}>
      <View style={s.bar}>
        {state.routes.map((route: any, i: number) => {
          const meta = ICONS[route.name];
          if (!meta) return null;
          const focused = state.index === i;
          const press = () => {
            const e = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              onPress={press}
              accessibilityLabel={meta.label}
              style={[s.pill, focused ? s.pillOn : s.pillOff]}
            >
              <Ionicons name={meta.icon} size={26} color="#fff" />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <GlassBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="chat" />
      <Tabs.Screen name="image" />
      <Tabs.Screen name="video" />
    </Tabs>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 8,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  pill: { width: 68, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: '#0b8bf5' },
  pillOff: { backgroundColor: 'rgba(11,139,245,0.55)' },
});
