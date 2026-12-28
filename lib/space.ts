// master-ai/lib/space.ts
// Floating tab bar ke neeche content na chhupe: har screen ke ScrollView/FlatList mein
// contentContainerStyle={{ paddingBottom: useBottomSpace() }} lagao.
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BAR_HEIGHT = 62; // pill 46 + padding 8*2 (tabs layout ke hisaab se)

export function useBottomSpace(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 8) + 16 + BAR_HEIGHT + 16;
}
