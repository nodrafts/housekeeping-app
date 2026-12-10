import React from 'react';
import { View, ViewProps } from 'react-native';
import { colors, radii } from '../../lib/theme';

export function Card({ children, style, ...props }: ViewProps) {
  return (
    <View
      {...props}
      style={[{
        backgroundColor: colors.card,
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
      }, style]}
    >
      {children}
    </View>
  );
}
