import { useMemo } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../lib/theme';

export function useTabBarStyle() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'web' ? 14 : 0);

  return useMemo(
    () => ({
      backgroundColor: colors.card,
      borderTopColor: 'transparent',
      borderTopWidth: 0,
      borderRadius: 16,
      position: 'absolute' as const,
      left: 14,
      right: 14,
      bottom: 10,
      elevation: 0,
      shadowColor: '#121a28',
      shadowOpacity: 0.12,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 5 },
      height: Platform.OS === 'web' ? 70 : 64 + bottomInset,
      paddingBottom: Platform.OS === 'web' ? 5 : Math.max(9, bottomInset),
      paddingTop: Platform.OS === 'web' ? 5 : 7,
      borderWidth: 1,
      borderColor: 'rgba(18,26,40,0.07)',
    }),
    [bottomInset],
  );
}
