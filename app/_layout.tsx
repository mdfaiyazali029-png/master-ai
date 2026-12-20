// master-ai/app/_layout.tsx
// Build-safe: koi ../lib/ import nahi. Error logger isi file mein hai.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// JS ki galti par poori app band hone ki jagah error screen dikhe
export { ErrorBoundary } from 'expo-router';

// Chhota built-in error logger (lib/errorLog ki zaroorat nahi)
const g: any = globalThis;
if (g.ErrorUtils && !g.__masterAiLoggerInstalled) {
  g.__masterAiLoggerInstalled = true;
  const previous = g.ErrorUtils.getGlobalHandler?.();
  g.ErrorUtils.setGlobalHandler((error: any, isFatal?: boolean) => {
    try {
      console.error('[Master AI]', isFatal ? 'FATAL' : 'ERROR', error);
    } catch {}
    previous?.(error, isFatal);
  });
}

// Flow: index -> welcome -> (tabs). Baaki screens (code, editor, photo,
// cleaner, more) Expo Router khud file ke naam se pehchan leta hai.
export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </>
  );
}
