import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Text from './ui/AppText';
import type { RoomAssignment } from '../modules/housekeeping/types';
import { colors, radii, spacing } from '../lib/theme';
import { Icon } from './ui/Icon';
import { Tag } from './ui/Tag';
import { useTranslation } from 'react-i18next';

function statusTone(status: RoomAssignment['status']) {
  if (status === 'READY') return 'ready' as const;
  if (status === 'CLEANING') return 'cleaning' as const;
  if (status === 'STAY_OVER') return 'dnd' as const;
  return 'todo' as const;
}

function statusLabel(status: RoomAssignment['status'], t: (key: string) => string) {
  if (status === 'READY') return t('status.ready');
  if (status === 'CLEANING') return t('status.cleaning');
  if (status === 'STAY_OVER') return t('status.stayOver');
  return t('status.checkout');
}

function statusIcon(status: RoomAssignment['status']) {
  if (status === 'READY') return 'check' as const;
  if (status === 'CLEANING') return 'sparkles' as const;
  if (status === 'STAY_OVER') return 'hand' as const;
  return 'bed' as const;
}

export function RoomCard({ assignment, onPress, issueCount = 0 }: { assignment: RoomAssignment; onPress: () => void; issueCount?: number }) {
  const { t } = useTranslation();
  const total = assignment.checklist.length || 1;
  const done = assignment.checklist.filter((item) => item.done).length;
  const tone = statusTone(assignment.status);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={`${t('rooms.room', { number: assignment.roomNumber })}, ${statusLabel(assignment.status, t)}`}
      style={{ flex: 1, minHeight: 132, padding: 14, borderRadius: radii.lg, backgroundColor: assignment.status === 'READY' ? colors.stageReady : assignment.status === 'CLEANING' ? colors.stageCleaning : assignment.status === 'STAY_OVER' ? colors.stageDnd : colors.stageToClean }}
    >
      <View style={{ flex: 1, justifyContent: 'space-between', gap: spacing.md }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <Text style={{ color: colors.foreground, fontFamily: 'Geist_700Bold', fontSize: 30, fontWeight: '800', letterSpacing: -1 }}>{assignment.roomNumber}</Text>
            {issueCount > 0 ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Icon name="alert-circle" size={15} color={colors.destructive} />
                <Text style={{ color: colors.destructive, fontFamily: 'Geist_600SemiBold', fontSize: 11, fontWeight: '800' }}>{issueCount}</Text>
              </View>
            ) : null}
          </View>
          <Text style={{ marginTop: 3, color: colors.mutedForeground, fontSize: 12 }} numberOfLines={1}>
            {assignment.roomType ?? (assignment.floor ? `${t('rooms.floor', { floor: assignment.floor })}` : t('rooms.floorMissing'))}
            {assignment.roomType ? (assignment.floor ? ` · ${t('rooms.floor', { floor: assignment.floor })}` : '') : assignment.type ? ` · ${assignment.type}` : ''}
          </Text>
        </View>

        <View>
          <Tag
            label={assignment.status === 'CLEANING' ? `${statusLabel(assignment.status, t)} ${done}/${total}` : statusLabel(assignment.status, t)}
            tone={tone}
            icon={statusIcon(assignment.status)}
            progress={assignment.status === 'CLEANING' ? done / total : undefined}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}
