// master-ai/app/_layout.tsx
// Root: custom ErrorBoundary (white screen nahi) + global handler (release mein app exit nahi).
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import type { ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Render ki galti par white screen/exit ki jagah yeh screen
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 8 }}>Kuch gadbad ho gayi</Text>
      <Text style={{ color: '#555', textAlign: 'center', marginBottom: 20 }} numberOfLines={6}>
        {String(error?.message ?? error)}
      </Text>
      <Pressable
        onPress={retry}
        style={{ backgroundColor: '#0b8bf5', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 }}
      >
        <Text style={{ color: '#fff', fontSize: 16 }}>Dobara try karo</Text>
      </Pressable>
    </View>
  );
}

// Global handler: release APK mein JS ki fatal error par app launcher par exit na ho.
// (Debug mein asli behaviour rehta hai.)
const g: any = globalThis;
if (g.ErrorUtils && !g.__masterAiHandlerInstalled) {
  g.__masterAiHandlerInstalled = true;
  const previous = g.ErrorUtils.getGlobalHandler?.();
  g.ErrorUtils.setGlobalHandler((error: any, isFatal?: boolean) => {
    try {
      console.error('[Master AI]', isFatal ? 'FATAL' : 'ERROR', error);
    } catch {}
    if (__DEV__) previous?.(error, isFatal);
  });
}

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </>
  );
}
