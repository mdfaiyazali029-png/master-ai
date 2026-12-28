// master-ai/lib/SafeVideo.tsx
// Black screen nahi: loading spinner, 15 sec timeout, error par browser fallback.
// Zaroori: workflow mein `npx expo install expo-video` (nahi hoga to fallback message dikhega).
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

let VideoMod: any = null;
try {
  VideoMod = require('expo-video');
} catch {
  VideoMod = null;
}

function Fallback({ url, msg }: { url: string; msg: string }) {
  return (
    <View style={s.center}>
      <Text style={s.msg}>{msg}</Text>
      <Pressable style={s.btn} onPress={() => Linking.openURL(url).catch(() => {})}>
        <Text style={s.btnText}>Browser mein kholo</Text>
      </Pressable>
    </View>
  );
}

function Inner({ url }: { url: string }) {
  const { useVideoPlayer, VideoView } = VideoMod;
  const player = useVideoPlayer(url, (p: any) => {
    try {
      p.loop = false;
      p.play();
    } catch {}
  });
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let sub: any;
    try {
      sub = player.addListener('statusChange', (e: any) => {
        const st = e?.status ?? e;
        if (st === 'readyToPlay') setState('ready');
        else if (st === 'error') setState('error');
      });
    } catch {}
    const t = setTimeout(() => setState((cur) => (cur === 'loading' ? 'error' : cur)), 15000);
    return () => {
      clearTimeout(t);
      try { sub?.remove(); } catch {}
    };
  }, [player]);

  if (state === 'error') return <Fallback url={url} msg="Video chal nahi paaya." />;
  return (
    <View style={s.fill}>
      <VideoView player={player} style={s.fill} nativeControls contentFit="contain" />
      {state === 'loading' && (
        <View style={[s.center, StyleSheet.absoluteFill]} pointerEvents="none">
          <ActivityIndicator size="large" color="#fff" />
          <Text style={s.msg}>Video load ho rahi hai...</Text>
        </View>
      )}
    </View>
  );
}

export default function SafeVideo({ url }: { url: string }) {
  if (!url) return <Fallback url="" msg="Video ka link nahi mila." />;
  if (!VideoMod?.useVideoPlayer) return <Fallback url={url} msg="Is app mein video player abhi nahi hai." />;
  return <Inner url={url} />;
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000', padding: 24 },
  msg: { color: '#fff', marginTop: 12, textAlign: 'center' },
  btn: { marginTop: 16, backgroundColor: '#0b8bf5', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  btnText: { color: '#fff', fontSize: 15 },
});
