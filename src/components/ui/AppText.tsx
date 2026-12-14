import React from 'react';
import { StyleSheet, Text as NativeText, type TextProps, type TextStyle } from 'react-native';
import { Font } from '../../lib/theme';

function fontForWeight(weight?: TextStyle['fontWeight']) {
  if (weight === '800' || weight === '700' || weight === 'bold') return Font.bold;
  if (weight === '600') return Font.semibold;
  if (weight === '500') return Font.medium;
  return Font.regular;
}

/** Text primitive that keeps every screen on the reference app's Geist faces. */
export default function AppText({ style, ...props }: TextProps) {
  const resolvedStyle = StyleSheet.flatten(style) as TextStyle | null;
  const fontFamily = resolvedStyle?.fontFamily ?? fontForWeight(resolvedStyle?.fontWeight);

  return <NativeText {...props} style={[{ fontFamily }, style]} />;
}
