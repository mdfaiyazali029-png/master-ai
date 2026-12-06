import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Flow: index (Gmail) -> welcome (permission) -> (tabs) (Home/Chat/Image/Video)
// Tools ki alag screens (code, editor, cleaner, more) tabs ke upar khulti hain.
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
        <Stack.Screen name="cleaner" />
        <Stack.Screen name="more" />
      </Stack>
    </>
  );
}
