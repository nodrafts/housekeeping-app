import React from 'react';
import { View } from 'react-native';
import Text from './AppText';
import { colors, radii } from '../../lib/theme';
import { Icon, type IconName } from './Icon';

type Tone = 'todo' | 'cleaning' | 'dnd' | 'ready' | 'inspected' | 'danger' | 'neutral';

const tones: Record<Tone, { backgroundColor: string; color: string }> = {
  todo: { backgroundColor: colors.stageToClean, color: '#2c4e8c' },
  cleaning: { backgroundColor: colors.stageCleaning, color: '#7a5310' },
  dnd: { backgroundColor: colors.stageDnd, color: '#5e5246' },
  ready: { backgroundColor: colors.stageReady, color: '#2f6b4c' },
  inspected: { backgroundColor: colors.stageInspected, color: '#4f3f8f' },
  danger: { backgroundColor: colors.destructiveMuted, color: colors.destructive },
  neutral: { backgroundColor: colors.muted, color: colors.mutedForeground },
};

export function Tag({ label, tone = 'neutral', icon, progress }: { label: string; tone?: Tone; icon?: IconName; progress?: number }) {
  const palette = tones[tone];
  return (
    <View style={{ alignSelf: 'flex-start', minHeight: 34, paddingHorizontal: 10, borderRadius: radii.md, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.card }}>
      {typeof progress === 'number' ? (
        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(1, progress)) * 100}%`, backgroundColor: palette.backgroundColor }} />
      ) : null}
      {icon ? <Icon name={icon} size={16} color={palette.color} strokeWidth={2.3} /> : null}
      <Text style={{ zIndex: 1, color: palette.color, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
