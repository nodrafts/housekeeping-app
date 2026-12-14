import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  TouchableOpacity,
  View,
} from 'react-native';
import Text from '../components/ui/AppText';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/types';
import { Screen } from '../components/layout/Screen';
import { useAssignments } from '../modules/housekeeping/useAssignments';
import { useAuth } from '../modules/auth/useAuth';
import { useHotelStore } from '../modules/hotel/useHotelStore';
import { useAllIncidents, getOpenIncidentsForRoom } from '../modules/housekeeping/useIncidents';
import { DEFAULT_HOTEL_CODE, getHotelDisplayName } from '../lib/propertyConfig';
import { colors, radii } from '../lib/theme';
import { useTranslation } from 'react-i18next';
import { useUpdateStatus } from '../modules/housekeeping/useAssignment';
import { HotelSelector } from '../components/HotelSelector';
import { RoomCard } from '../components/RoomCard';

type Props = NativeStackScreenProps<AppStackParamList, 'RoomsList'> | any;

function dateToInput(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatRoomsDate(value: Date) {
  return value.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function RoomsListScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { selectedHotel } = useHotelStore();
  const hotelCode = selectedHotel?.hotelCode ?? user?.hotelCode ?? DEFAULT_HOTEL_CODE;
  const hotelName = getHotelDisplayName(hotelCode, selectedHotel?.name ?? user?.hotelName) || hotelCode;
  const [selectedDate] = useState(dateToInput(new Date()));
  const displayDate = useMemo(() => formatRoomsDate(new Date()), []);
  const { data = [], isLoading, refetch, isFetching } = useAssignments(hotelCode);
  const { data: allIncidents = [] } = useAllIncidents(hotelCode);
  const updateStatus = useUpdateStatus();
  const [filter, setFilter] = useState<'TODO' | 'READY' | 'ALL'>('TODO');

  const filteredData = useMemo(() => data.filter((item) => (
    filter === 'ALL' ? true : filter === 'READY' ? item.status === 'READY' : item.status !== 'READY'
  )), [data, filter]);
  const gridRows = useMemo(() => {
    const rows: Array<[(typeof filteredData)[number], (typeof filteredData)[number] | null]> = [];
    for (let index = 0; index < filteredData.length; index += 2) {
      rows.push([filteredData[index], filteredData[index + 1] ?? null]);
    }
    return rows;
  }, [filteredData]);
  const readyCount = data.filter((item) => item.status === 'READY').length;
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? t('profile.employee');

  const openRoom = (item: (typeof data)[number]) => {
    if (item.status === 'CLEANING' || item.status === 'READY') {
      navigation.navigate('RoomDetails', { assignmentId: item.id, dueDate: item.dueDate ?? selectedDate });
      return;
    }

    updateStatus.mutate(
      { hotelCode, assignment: item, status: 'CLEANING', checklist: item.checklist },
      {
        onSuccess: () => {
          navigation.navigate('RoomDetails', { assignmentId: item.id, dueDate: item.dueDate ?? selectedDate });
        },
        onError: () => {
          Alert.alert(t('rooms.couldNotStart'));
        },
      },
    );
  };

  const renderRoomCard = (item: (typeof data)[number]) => {
    const openIncidents = getOpenIncidentsForRoom(allIncidents, item.roomNumber);
    return <RoomCard assignment={item} issueCount={openIncidents.length} onPress={() => openRoom(item)} />;
  };

  return (
    <Screen safeAreaColor={colors.background}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          backgroundColor: colors.background,
        }}
      >
        <HotelSelector compact onHotelChange={() => setFilter('TODO')} />

        <View style={{ marginTop: 8 }}>
          <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6, color: colors.foreground }}>
            {displayDate}
          </Text>
          <Text style={{ marginTop: 2, fontSize: 14, color: colors.mutedForeground }}>
            {t('rooms.greeting', { name: firstName })}
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14, backgroundColor: colors.background }}>
        <View style={{ flexDirection: 'row', padding: 4, borderRadius: radii.md, backgroundColor: '#e4eaf3' }}>
          {([['TODO', t('rooms.toDoCount', { count: Math.max(0, data.length - readyCount) })], ['READY', t('rooms.readyCount', { count: readyCount })], ['ALL', t('rooms.allCount', { count: data.length })]] as const).map(([value, label]) => {
            const selected = filter === value;
            const count = label.match(/\d+/)?.[0] ?? '0';
            const shortLabel = label.replace(count, '').trim();
            const displayLabel = shortLabel.charAt(0).toUpperCase() + shortLabel.slice(1);
            return (
              <TouchableOpacity key={value} onPress={() => setFilter(value)} style={{ flex: 1, minHeight: 42, borderRadius: radii.sm, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? colors.card : 'transparent', shadowColor: selected ? '#121a28' : 'transparent', shadowOpacity: selected ? 0.08 : 0, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } }}>
                <Text style={{ fontSize: 13, fontWeight: selected ? '800' : '600', color: selected ? colors.foreground : colors.mutedForeground }}>{displayLabel}</Text>
                <View style={{ minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? colors.selected : '#d9e0eb' }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: selected ? colors.primary : colors.mutedForeground }}>{count}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={gridRows}
          keyExtractor={(item, index) => `${item[0].id}-${index}`}
          refreshing={isFetching}
          onRefresh={refetch}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 96, gap: 12 }}
          ListEmptyComponent={
            <View
              style={{
                padding: 20,
                borderRadius: radii.md,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>{t('rooms.noRooms')}</Text>
              <Text style={{ marginTop: 4, fontSize: 13, color: colors.mutedForeground }}>
                {t('rooms.noRoomsDescription', { hotelCode: hotelName })}
              </Text>
            </View>
          }
          renderItem={({ item: [left, right] }) => (
            <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16 }}>
              <View style={{ flex: 1 }}>{renderRoomCard(left)}</View>
              <View style={{ flex: 1 }}>{right ? renderRoomCard(right) : null}</View>
            </View>
          )}
        />
      )}
    </Screen>
  );
}
