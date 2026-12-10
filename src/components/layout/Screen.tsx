import React from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../lib/theme';

interface Props {
  children: React.ReactNode;
  safeAreaColor?: string;
  showMessagesButton?: boolean; // kept for API compat, no longer renders FAB
}

export function TopSafeArea({ color = colors.card }: { color?: string }) {
  const insets = useSafeAreaInsets();
  // The reference web app starts at the top of the device frame. Native
  // builds still keep the platform-provided safe-area inset.
  const topInset = Platform.OS === 'web' ? 0 : insets.top;

  return <View testID="top-safe-area" style={{ height: topInset, flexShrink: 0, backgroundColor: color }} />;
}

export function Screen({ children, safeAreaColor = colors.card }: Props) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TopSafeArea color={safeAreaColor} />
      <View style={{ flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' }}>{children}</View>
    </View>
  );
}
