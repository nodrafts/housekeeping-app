import React from 'react';
import { ActivityIndicator, Pressable, ViewStyle } from 'react-native';
import Text from './AppText';
import { colors, radii } from '../../lib/theme';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

export function BigButton({
  label,
  icon,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: ViewStyle;
}) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isGhost = variant === 'ghost';
  const foreground = isPrimary ? colors.primaryForeground : isDanger ? colors.primaryForeground : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [{
        minHeight: isGhost ? 48 : 56,
        paddingHorizontal: 18,
        borderRadius: radii.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        backgroundColor: isPrimary ? colors.primary : isDanger ? colors.destructive : isGhost ? 'transparent' : colors.card,
        borderWidth: isPrimary || isDanger || isGhost ? 0 : 1,
        borderColor: colors.border,
        opacity: disabled ? 0.5 : pressed ? 0.82 : 1,
      }, style]}
    >
      {loading ? <ActivityIndicator color={foreground} /> : null}
      {icon && !loading ? <Icon name={icon} size={20} color={foreground} strokeWidth={2.4} /> : null}
      <Text style={{ color: foreground, fontSize: 16, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}
