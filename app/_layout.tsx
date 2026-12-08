import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { installErrorLogger } from '../lib/errorLog';

installErrorLogger();

// JS ki galti par poori app band hone ki jagah error screen dikhe
export { ErrorBoundary } from 'expo-router';

// Flow: index (Gmail) -> welcome (permission) -> (tabs) (Home/Chat/Image/Video)
// Tools ki alag screens (code, editor, photo, cleaner, more) tabs ke upar khulti hain.
export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="code" />
        <Stack.Screen name="editor" />
        <Stack.Screen name="photo" />
        <Stack.Screen name="cleaner" />
        <Stack.Screen name="more" />
      </Stack>
    </>
  );
}
