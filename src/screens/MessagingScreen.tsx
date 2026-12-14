import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Text from '../components/ui/AppText';
import { Icon } from '../components/ui/Icon';
import { useTranslation } from 'react-i18next';
import { Screen } from '../components/layout/Screen';
import { colors, Font, radii } from '../lib/theme';
import { useTabBarStyle } from '../navigation/tabBarStyles';
import { useAuthContext } from '../modules/auth/AuthProvider';
import { createMessageId } from '../modules/chat/avro';
import { realtimeChatClient } from '../modules/chat/realtimeClient';
import {
  useConversationChannels,
  useConversationPeople,
  type ConversationChannel,
  type ConversationPerson,
} from '../modules/chat/useConversations';
import {
  useDirectMessages,
  useMessages,
  type ChatMessage,
} from '../modules/chat/useMessages';
import { useRealtimeChannel } from '../modules/chat/useRealtimeChannel';
import { markMessagesRead } from '../modules/chat/useUnreadCount';
import { hasHotelPermission } from '../modules/auth/permissions';
import {
  addChannelMember,
  demoteChannelAdmin,
  leaveChannel,
  promoteChannelAdmin,
  removeChannelMember,
  transferChannelOwner,
  updateChannel,
  type ChannelDetails,
} from '../modules/chat/channelApi';

type Conversation =
  | {
      kind: 'channel';
      id: string;
      title: string;
      description?: string | null;
      channel: ConversationChannel;
    }
  | { kind: 'person'; id: string; title: string; description?: string | null };

type ConversationFilter = 'all' | 'unread' | 'groups' | 'people';

type Incident = {
  incidentId: string;
  roomNumber: string | null;
  item: string | null;
  issue: string | null;
  category: string | null;
  severity: string | null;
};

function parseIncident(text: string): Incident | null {
  const match = text.match(
    /\[INCIDENT:([^\]]+)\]\s+Room\s+(\S+)\s+\|\s+([^:]+):\s+([^|]+)\s+\|(?:\s+Category:\s+([^|]+)\s+\|)?\s+Severity:\s+(.+)/i,
  );
  if (!match) return null;
  return {
    incidentId: match[1].trim(),
    roomNumber: match[2].trim(),
    item: match[3].trim(),
    issue: match[4].trim(),
    category: match[5]?.trim() ?? null,
    severity: match[6].trim(),
  };
}

function initials(value: string) {
  return (
    value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase())
      .join('') || '#'
  );
}

export function MessagingScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const tabBarStyle = useTabBarStyle();
  const { user, accessToken } = useAuthContext();
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [search, setSearch] = useState('');
  const [listFilter, setListFilter] = useState<ConversationFilter>('all');
  const [draft, setDraft] = useState('');
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [incident, setIncident] = useState<Incident | null>(null);
  const [channelMenu, setChannelMenu] = useState(false);
  const [channelDetails, setChannelDetails] = useState<ChannelDetails | null>(
    null,
  );
  const [channelEditor, setChannelEditor] = useState(false);
  const [memberManager, setMemberManager] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrivate, setEditPrivate] = useState(false);
  const [channelBusy, setChannelBusy] = useState(false);
  const canUseDirectMessages = hasHotelPermission(user, 'perm_chat_direct');
  const canManageChannels = hasHotelPermission(
    user,
    'perm_chat_channel_manage',
  );
  const selectedChannelArchived =
    selected?.kind === 'channel' && channelDetails?.isArchived === true;

  useLayoutEffect(() => {
    navigation.setOptions({
      tabBarStyle: selected ? { display: 'none' } : tabBarStyle,
    });
    return () => navigation.setOptions({ tabBarStyle });
  }, [navigation, selected, tabBarStyle]);

  const channelsQuery = useConversationChannels();
  const peopleQuery = useConversationPeople(
    user?.orgId,
    user?.id,
    canUseDirectMessages || canManageChannels,
  );
  const groupName = selected?.kind === 'channel' ? selected.id : '';
  const personId = selected?.kind === 'person' ? selected.id : '';
  const channelMessages = useMessages(groupName, 50);
  const directMessages = useDirectMessages(personId, 50);
  const realtime = useRealtimeChannel({
    userId: user?.id,
    token: accessToken,
    channelName: groupName,
    allowDirectMessages: canUseDirectMessages,
  });
  const messagesLoading =
    selected?.kind === 'person'
      ? directMessages.isLoading
      : channelMessages.isLoading;
  const messagesError =
    selected?.kind === 'person'
      ? directMessages.isError
      : channelMessages.isError;

  const combinedMessages = useMemo(() => {
    const baseMessages =
      selected?.kind === 'person'
        ? directMessages.data ?? []
        : channelMessages.data ?? [];
    const byId = new Map<string, ChatMessage>();
    [...baseMessages, ...localMessages].forEach(
      message => message?.id && byId.set(message.id, message),
    );
    return Array.from(byId.values()).sort(
      (a, b) =>
        new Date(a.createdAt ?? 0).getTime() -
        new Date(b.createdAt ?? 0).getTime(),
    );
  }, [channelMessages.data, directMessages.data, localMessages, selected?.kind]);

  useEffect(() => {
    markMessagesRead();
  }, []);
  useEffect(() => {
    setLocalMessages([]);
  }, [selected?.kind, selected?.id]);
  useEffect(() => {
    realtimeChatClient.setActiveChannel(
      selected?.kind === 'channel' ? selected.id : null,
    );
    return () => realtimeChatClient.setActiveChannel(null);
  }, [selected]);
  useEffect(() => {
    if (selected?.kind !== 'channel') {
      setChannelDetails(null);
      return;
    }
    setChannelDetails(selected.channel as ChannelDetails);
  }, [selected]);
  useEffect(
    () =>
      realtimeChatClient.onEvent(event => {
        if (event.kind !== 'text' || !selected) return;
        if (selected.kind === 'channel' && event.groupName !== selected.id)
          return;
        if (selected.kind === 'person' && event.groupName) return;
        if (selected.kind === 'person' && event.userId !== selected.id) return;
        setLocalMessages(current => [
          ...current,
          {
            id: event.messageId,
            groupName: event.groupName || selected.id,
            senderName: event.userId,
            text: event.text,
            createdAt: event.createdAt
              ? new Date(event.createdAt).toISOString()
              : null,
          },
        ]);
      }),
    [selected],
  );

  const normalizedSearch = search.trim().toLowerCase();
  const channels = (channelsQuery.data ?? []).filter(
    (channel: ConversationChannel) =>
      (channel.displayName ?? channel.channelName)
        .toLowerCase()
        .includes(normalizedSearch),
  );
  const people = (peopleQuery.data ?? []).filter((person: ConversationPerson) =>
    `${person.name} ${person.email}`.toLowerCase().includes(normalizedSearch),
  );
  const visibleChannels = listFilter === 'people' || listFilter === 'unread' ? [] : channels;
  const visiblePeople = listFilter === 'groups' || listFilter === 'unread' ? [] : people;
  const canManageSelected = Boolean(
    selected?.kind === 'channel' &&
      canManageChannels &&
      user?.id &&
      (channelDetails?.admins?.includes(user.id) ||
        channelDetails?.createdBy === user.id),
  );

  const applyChannel = (updated: ChannelDetails) => {
    setChannelDetails(updated);
    if (selected?.kind === 'channel') {
      setSelected({
        ...selected,
        title: updated.displayName || updated.channelName,
        description: updated.description,
        channel: updated,
      });
    }
    void channelsQuery.refetch();
  };

  const runChannelAction = async (
    action: () => Promise<ChannelDetails>,
    success: string,
  ) => {
    setChannelBusy(true);
    try {
      applyChannel(await action());
      Alert.alert(success);
    } catch (error: any) {
      Alert.alert(
        'Could not update channel',
        error?.response?.data || error?.message || 'Please try again.',
      );
    } finally {
      setChannelBusy(false);
    }
  };

  const confirmLeaveChannel = () => {
    if (selected?.kind !== 'channel') return;
    setChannelMenu(false);
    Alert.alert('Leave channel?', 'You will need an admin to add you again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          await leaveChannel(selected.id);
          setSelected(null);
          void channelsQuery.refetch();
        },
      },
    ]);
  };

  const saveChannel = async () => {
    if (selected?.kind !== 'channel') return;
    await runChannelAction(
      () =>
        updateChannel(selected.id, {
          displayName: editName.trim(),
          description: editDescription.trim(),
          isPrivate: editPrivate,
        }),
      'Channel updated',
    );
    setChannelEditor(false);
  };

  const send = (value?: string) => {
    const text = (typeof value === 'string' ? value : draft).trim();
    if (!text || !selected) return;
    const id = createMessageId();
    setLocalMessages(current => [
      ...current,
      {
        id,
        groupName: selected.id,
        senderEmail: user?.email,
        senderName: user?.name,
        text,
        createdAt: new Date().toISOString(),
      },
    ]);
    setDraft('');
    if (selected.kind === 'person')
      realtimeChatClient.sendTextToUser({
        targetUserId: selected.id,
        text,
        messageId: id,
      });
    else realtime.sendText(text, id);
  };

  if (!selected) {
    const listData = [
      ...(listFilter === 'unread' ? [{ type: 'empty', id: 'unread-empty' }] : []),
      ...(listFilter !== 'people' && listFilter !== 'unread'
        ? [
            { type: 'heading', id: 'channels' },
            ...(visibleChannels.length
              ? visibleChannels.map(value => ({ type: 'channel', id: value.channelName, value }))
              : [{ type: 'empty', id: 'channels-empty' }]),
          ]
        : []),
      ...(canUseDirectMessages && listFilter !== 'groups' && listFilter !== 'unread'
        ? [
            { type: 'heading', id: 'people' },
            ...(visiblePeople.length
              ? visiblePeople.map(value => ({ type: 'person', id: value.userId, value }))
              : [{ type: 'empty', id: 'people-empty' }]),
          ]
        : []),
    ] as any[];

    return (
      <Screen>
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 10,
            backgroundColor: colors.background,
          }}
        >
          <Text style={{ fontFamily: 'Geist_700Bold', fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6, color: colors.foreground }}>
            {t('chat.title')}
          </Text>
          <View style={{ marginTop: 12, height: 46, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }}>
            <Text style={{ marginRight: 8, fontSize: 20, color: colors.mutedForeground }}>⌕</Text>
            <TextInput value={search} onChangeText={setSearch} placeholder={t('chat.search')} placeholderTextColor={colors.mutedForeground} style={{ flex: 1, fontFamily: 'Geist_400Regular', color: colors.foreground, fontSize: 14, outlineStyle: 'none' } as object} />
          </View>
          <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {(['all', 'unread', 'groups', 'people'] as ConversationFilter[]).map((value) => {
              const selectedFilter = listFilter === value;
              const label = value === 'all' ? t('chat.all') : value === 'unread' ? t('chat.unread') : value === 'groups' ? t('chat.groups') : t('chat.directMessages');
              const count = value === 'all' ? channels.length + people.length : value === 'groups' ? channels.length : value === 'people' ? people.length : 0;
              return (
                <TouchableOpacity key={value} onPress={() => setListFilter(value)} style={{ minHeight: 34, borderRadius: radii.pill, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, backgroundColor: selectedFilter ? colors.primary : colors.card, borderWidth: selectedFilter ? 0 : 1, borderColor: colors.border }} activeOpacity={0.75}>
                  <Text style={{ fontFamily: selectedFilter ? 'Geist_600SemiBold' : 'Geist_500Medium', fontSize: 12, fontWeight: selectedFilter ? '800' : '600', color: selectedFilter ? colors.primaryForeground : colors.mutedForeground }}>{label}</Text>
                  <View style={{ minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: selectedFilter ? 'rgba(255,255,255,0.22)' : colors.muted }}>
                    <Text style={{ fontFamily: 'Geist_600SemiBold', fontSize: 10, color: selectedFilter ? colors.primaryForeground : colors.mutedForeground }}>{count}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <FlatList
          data={listData}
          keyExtractor={item => `${item.type}-${item.id}`}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          renderItem={({ item, index }) => {
            if (item.type === 'heading')
              return (
                <Text
                  style={{
                    marginTop: 12,
                    marginBottom: 7,
                    marginHorizontal: 4,
                    fontFamily: 'Geist_600SemiBold',
                    fontSize: 12,
                    fontWeight: '800',
                    color: colors.mutedForeground,
                    textTransform: 'uppercase',
                  }}
                >
                  {t(
                    item.id === 'people'
                      ? 'chat.directMessages'
                      : 'chat.channels',
                  )}
                </Text>
              );
            if (item.type === 'empty') {
              if (item.id === 'unread-empty') {
                return <Text style={{ padding: 18, color: colors.mutedForeground, fontFamily: 'Geist_400Regular', fontSize: 14 }}>{t('chat.noUnread')}</Text>;
              }
              const query =
                item.id === 'people-empty' ? peopleQuery : channelsQuery;
              if (query.isLoading)
                return (
                  <View
                    style={{
                      minHeight: 52,
                      alignItems: 'flex-start',
                      justifyContent: 'center',
                    }}
                  >
                    <ActivityIndicator color={colors.primary} />
                  </View>
                );
              if (query.isError)
                return (
                  <View style={{ paddingVertical: 10 }}>
                    <Text style={{ color: colors.destructive, fontSize: 13 }}>
                      {t(
                        item.id === 'people-empty'
                          ? 'chat.peopleLoadFailed'
                          : 'chat.channelsLoadFailed',
                      )}
                    </Text>
                    <TouchableOpacity
                      onPress={() => query.refetch()}
                      style={{
                        alignSelf: 'flex-start',
                        minHeight: 40,
                        marginTop: 8,
                        justifyContent: 'center',
                      }}
                    >
                      <Text
                        style={{ color: colors.primary, fontWeight: '800' }}
                      >
                        {t('common.retry')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              return (
                <Text
                  style={{
                    paddingVertical: 12,
                    color: colors.mutedForeground,
                    fontSize: 13,
                  }}
                >
                  {t(
                    item.id === 'people-empty'
                      ? 'chat.noPeople'
                      : 'chat.noChannels',
                  )}
                </Text>
              );
            }
            const title =
              item.type === 'person'
                ? item.value.name
                : item.value.displayName ?? item.value.channelName;
            const description =
              item.type === 'person'
                ? item.value.email
                : item.value.description ?? t('chat.channelDescription');
            const firstRow = listData[index - 1]?.type === 'heading';
            const lastRow = listData[index + 1]?.type === 'heading' || index === listData.length - 1;
            return (
              <TouchableOpacity
                onPress={() =>
                  setSelected(
                    item.type === 'channel'
                      ? {
                          kind: 'channel',
                          id: item.id,
                          title,
                          description,
                          channel: item.value,
                        }
                      : { kind: 'person', id: item.id, title, description },
                  )
                }
                style={{
                  minHeight: 72,
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  marginBottom: 1,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  borderTopLeftRadius: firstRow ? radii.lg : 0,
                  borderTopRightRadius: firstRow ? radii.lg : 0,
                  borderBottomLeftRadius: lastRow ? radii.lg : 0,
                  borderBottomRightRadius: lastRow ? radii.lg : 0,
                  backgroundColor: colors.card,
                }}
              >
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 13,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: item.type === 'channel' ? colors.stageToClean : colors.selected,
                  }}
                >
                  <Text style={{ color: colors.primary, fontWeight: '800' }}>
                    {item.type === 'channel' ? '#' : initials(title)}
                  </Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: 'Geist_600SemiBold',
                      fontSize: 15,
                      fontWeight: '700',
                      color: colors.foreground,
                    }}
                  >
                    {title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      marginTop: 3,
                      fontFamily: 'Geist_400Regular',
                      fontSize: 12,
                      color: colors.mutedForeground,
                    }}
                  >
                    {item.value.isArchived ? 'Archived channel' : description}
                  </Text>
                </View>
                <Text style={{ color: colors.mutedForeground, fontSize: 22 }}>›</Text>
              </TouchableOpacity>
            );
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1, minHeight: 0 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={64}
        >
        <View
          style={{
            minHeight: 66,
            paddingHorizontal: 14,
            paddingVertical: 10,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.background,
          }}
        >
          <TouchableOpacity
            onPress={() => setSelected(null)}
            style={{
              width: 44,
              height: 44,
              marginRight: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.card,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.foreground, fontSize: 22, lineHeight: 24 }}>
              ←
            </Text>
          </TouchableOpacity>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.selected,
            }}
          >
            <Text style={{ color: colors.primary, fontFamily: Font.semibold, fontSize: 13 }}>
              {selected.kind === 'person' ? initials(selected.title) : '#'}
            </Text>
            <View
              style={{
                position: 'absolute',
                right: -1,
                bottom: -1,
                width: 9,
                height: 9,
                borderRadius: 5,
                borderWidth: 2,
                borderColor: colors.background,
                backgroundColor: '#44a86a',
              }}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{
                color: colors.foreground,
                fontFamily: Font.semibold,
                fontSize: 16,
                lineHeight: 20,
              }}
            >
              {selected.kind === 'channel' ? `# ${selected.title}` : selected.title}
            </Text>
            <Text style={{ marginTop: 1, color: '#44a86a', fontFamily: Font.medium, fontSize: 11 }}>
              {realtime.status === 'connected' ? 'Online' : t('chat.reconnecting')}
            </Text>
          </View>
          {selected.kind === 'channel' && (
            <TouchableOpacity
              onPress={() => setChannelMenu(true)}
              accessibilityLabel="Channel options"
              style={{
                width: 44,
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
                <Text style={{ color: colors.mutedForeground, fontSize: 24 }}>
                ⋮
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {messagesLoading ? (
          <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />
        ) : messagesError ? (
          <Text style={{ padding: 20, color: colors.destructive }}>
            {t('chat.loadFailed')}
          </Text>
        ) : (
          <FlatList
            data={combinedMessages}
            keyExtractor={item => item.id}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 12 }}
            ListHeaderComponent={
              <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                <View
                  style={{
                    paddingHorizontal: 11,
                    paddingVertical: 6,
                    borderRadius: 10,
                    backgroundColor: colors.card,
                    shadowColor: '#121a28',
                    shadowOpacity: 0.07,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 2 },
                  }}
                >
                  <Text style={{ color: colors.mutedForeground, fontFamily: Font.medium, fontSize: 12 }}>
                    Today
                  </Text>
                </View>
              </View>
            }
            ListEmptyComponent={
              <Text
                style={{ textAlign: 'center', color: colors.mutedForeground }}
              >
                {t('chat.noMessages')}
              </Text>
            }
            renderItem={({ item }) => {
              const mine =
                (!!item.senderEmail &&
                  !!user?.email &&
                  item.senderEmail.toLowerCase() ===
                    user.email.toLowerCase()) ||
                item.senderName === user?.id;
              const parsed = parseIncident(item.text);
              return (
                <TouchableOpacity
                  disabled={!parsed}
                  onPress={() => parsed && setIncident(parsed)}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    marginBottom: 6,
                    borderRadius: 10,
                    borderBottomRightRadius: mine ? 4 : 10,
                    borderBottomLeftRadius: mine ? 10 : 4,
                    backgroundColor: mine ? colors.primary : colors.card,
                    borderWidth: mine ? 0 : 1,
                    borderColor: parsed ? colors.warning : colors.border,
                    paddingHorizontal: 11,
                    paddingVertical: 7,
                    shadowColor: '#121a28',
                    shadowOpacity: mine ? 0 : 0.05,
                    shadowRadius: 7,
                    shadowOffset: { width: 0, height: 2 },
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                    <Text
                      style={{
                        flexShrink: 1,
                        color: mine ? colors.primaryForeground : colors.foreground,
                        fontFamily: Font.regular,
                        fontSize: 14,
                        lineHeight: 19,
                      }}
                    >
                      {item.text}
                    </Text>
                    {item.createdAt ? (
                      <Text
                        style={{
                          color: mine ? colors.primaryForeground : colors.mutedForeground,
                          fontFamily: Font.regular,
                          fontSize: 10,
                          opacity: mine ? 0.72 : 1,
                        }}
                      >
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )}
        {!selectedChannelArchived && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, flexShrink: 0, maxHeight: 46 }}
            contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 14, paddingBottom: 8, gap: 8 }}
          >
            {['👍 OK', '✅ Done', '🧻 Need supplies', '🆘 Need help'].map(reply => (
              <TouchableOpacity
                key={reply}
                onPress={() => send(reply)}
                style={{
                  minHeight: 38,
                  paddingHorizontal: 12,
                  borderRadius: 11,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: colors.foreground, fontFamily: Font.medium, fontSize: 13 }}>
                  {reply}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        <View
          style={{
            minHeight: 66,
            flexDirection: 'row',
            alignItems: 'flex-end',
            paddingHorizontal: 14,
            paddingVertical: 10,
            gap: 8,
            flexShrink: 0,
            backgroundColor: colors.background,
          }}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            editable={!selectedChannelArchived}
            multiline
            placeholder={
              selectedChannelArchived
                ? 'This channel is archived'
                : t('chat.writeMessage')
            }
            placeholderTextColor={colors.mutedForeground}
            style={{
              flex: 1,
              maxHeight: 100,
              minHeight: 44,
              borderRadius: radii.pill,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 13,
              paddingVertical: 11,
              color: colors.foreground,
              fontFamily: Font.regular,
              fontSize: 14,
              lineHeight: 20,
              backgroundColor: colors.card,
              outlineStyle: 'none' as any,
              opacity: selectedChannelArchived ? 0.65 : 1,
            }}
          />
          <TouchableOpacity
            disabled={selectedChannelArchived || !draft.trim()}
            onPress={send}
            style={{
              width: 44,
              minWidth: 44,
              height: 44,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.primary,
              opacity: selectedChannelArchived || !draft.trim() ? 0.45 : 1,
            }}
          >
            <Icon name="arrow-up" size={19} strokeWidth={2.4} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
        </KeyboardAvoidingView>
      </View>
      <Modal
        visible={!!incident}
        transparent
        animationType="fade"
        onRequestClose={() => setIncident(null)}
      >
        <Pressable
          onPress={() => setIncident(null)}
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: 24,
            backgroundColor: 'rgba(0,0,0,0.45)',
          }}
        >
          {incident ? (
            <View
              onStartShouldSetResponder={() => true}
              style={{
                borderRadius: radii.lg,
                backgroundColor: colors.card,
                padding: 18,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '800',
                  color: colors.foreground,
                }}
              >
                {t('chat.incident', { id: incident.incidentId })}
              </Text>
              {(
                [
                  ['room', incident.roomNumber],
                  ['item', incident.item],
                  ['issue', incident.issue],
                  ['category', incident.category],
                  ['severity', incident.severity],
                ] as const
              ).map(([label, value]) =>
                value ? (
                  <Text
                    key={label}
                    style={{ marginTop: 8, color: colors.foreground }}
                  >
                    <Text style={{ fontWeight: '800' }}>
                      {t(`chat.${label}`)}:{' '}
                    </Text>
                    {value}
                  </Text>
                ) : null,
              )}
              <Text
                style={{
                  marginTop: 14,
                  color: colors.mutedForeground,
                  fontSize: 12,
                }}
              >
                {t('chat.incidentHelp')}
              </Text>
              <TouchableOpacity
                onPress={() => setIncident(null)}
                style={{
                  marginTop: 18,
                  minHeight: 44,
                  borderRadius: radii.md,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: colors.primaryForeground, fontWeight: '800' }}
                >
                  {t('chat.close')}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </Pressable>
      </Modal>
      <Modal
        visible={channelMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setChannelMenu(false)}
      >
        <Pressable
          onPress={() => setChannelMenu(false)}
          style={{
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(0,0,0,0.35)',
          }}
        >
          <View
            onStartShouldSetResponder={() => true}
            style={{
              backgroundColor: colors.card,
              padding: 20,
              paddingBottom: 34,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: '800',
                color: colors.foreground,
              }}
            >
              {selected.title}
            </Text>
            <MenuAction
              label="Channel members"
              onPress={() => {
                setChannelMenu(false);
                setMemberManager(true);
              }}
            />
            {canManageSelected && (
              <MenuAction
                label="Edit channel"
                onPress={() => {
                  setEditName(
                    channelDetails?.displayName ||
                      channelDetails?.channelName ||
                      '',
                  );
                  setEditDescription(channelDetails?.description || '');
                  setEditPrivate(Boolean(channelDetails?.isPrivate));
                  setChannelMenu(false);
                  setChannelEditor(true);
                }}
              />
            )}
            {canManageSelected && (
              <MenuAction
                label={
                  channelDetails?.isArchived
                    ? 'Restore channel'
                    : 'Archive channel'
                }
                onPress={() => {
                  setChannelMenu(false);
                  void runChannelAction(
                    () =>
                      updateChannel(selected.id, {
                        isArchived: !channelDetails?.isArchived,
                      }),
                    channelDetails?.isArchived
                      ? 'Channel restored'
                      : 'Channel archived',
                  );
                }}
              />
            )}
            {channelDetails?.createdBy !== user?.id && (
              <MenuAction
                label="Leave channel"
                destructive
                onPress={confirmLeaveChannel}
              />
            )}
          </View>
        </Pressable>
      </Modal>
      <Modal
        visible={channelEditor}
        transparent
        animationType="slide"
        onRequestClose={() => setChannelEditor(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: 20,
            backgroundColor: 'rgba(0,0,0,0.4)',
          }}
        >
          <View
            style={{
              borderRadius: 16,
              backgroundColor: colors.card,
              padding: 18,
            }}
          >
            <Text
              style={{
                fontSize: 19,
                fontWeight: '800',
                color: colors.foreground,
              }}
            >
              Edit channel
            </Text>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Channel name"
              style={{
                marginTop: 16,
                minHeight: 46,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                paddingHorizontal: 12,
                color: colors.foreground,
              }}
            />
            <TextInput
              value={editDescription}
              onChangeText={setEditDescription}
              placeholder="Description"
              style={{
                marginTop: 12,
                minHeight: 46,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                paddingHorizontal: 12,
                color: colors.foreground,
              }}
            />
            <View
              style={{
                marginTop: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: colors.foreground }}>Private channel</Text>
              <Switch value={editPrivate} onValueChange={setEditPrivate} />
            </View>
            <View
              style={{
                marginTop: 18,
                flexDirection: 'row',
                justifyContent: 'flex-end',
                gap: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => setChannelEditor(false)}
                style={{ padding: 12 }}
              >
                <Text
                  style={{ fontWeight: '700', color: colors.mutedForeground }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={channelBusy || !editName.trim()}
                onPress={() => void saveChannel()}
                style={{
                  borderRadius: 10,
                  backgroundColor: colors.primary,
                  padding: 12,
                }}
              >
                <Text
                  style={{ fontWeight: '800', color: colors.primaryForeground }}
                >
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={memberManager}
        animationType="slide"
        onRequestClose={() => setMemberManager(false)}
      >
        <Screen>
          <View
            style={{
              minHeight: 64,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 12,
              backgroundColor: colors.primary,
            }}
          >
            <TouchableOpacity
              onPress={() => setMemberManager(false)}
              style={{ padding: 12 }}
            >
              <Text style={{ color: colors.primaryForeground, fontSize: 28 }}>
                ‹
              </Text>
            </TouchableOpacity>
            <Text
              style={{
                color: colors.primaryForeground,
                fontSize: 18,
                fontWeight: '800',
              }}
            >
              Channel members
            </Text>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {(channelDetails?.members ?? []).map(memberId => {
              const person = peopleQuery.data?.find(
                item => item.userId === memberId,
              );
              const isAdmin = channelDetails?.admins?.includes(memberId);
              const isOwner = channelDetails?.createdBy === memberId;
              return (
                <View
                  key={memberId}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: '800' }}>
                    {person?.name || memberId}
                  </Text>
                  <Text
                    style={{
                      marginTop: 2,
                      color: colors.mutedForeground,
                      fontSize: 12,
                    }}
                  >
                    {isOwner ? 'Owner' : isAdmin ? 'Admin' : 'Member'}
                  </Text>
                  {canManageSelected && memberId !== user?.id && (
                    <View
                      style={{
                        marginTop: 8,
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      {!isAdmin && (
                        <SmallAction
                          label="Make admin"
                          onPress={() =>
                            void runChannelAction(
                              () => promoteChannelAdmin(selected.id, memberId),
                              'Admin added',
                            )
                          }
                        />
                      )}
                      {isAdmin && !isOwner && (
                        <SmallAction
                          label="Remove admin"
                          onPress={() =>
                            void runChannelAction(
                              () => demoteChannelAdmin(selected.id, memberId),
                              'Admin removed',
                            )
                          }
                        />
                      )}
                      {channelDetails?.createdBy === user?.id && (
                        <SmallAction
                          label="Make owner"
                          onPress={() =>
                            void runChannelAction(
                              () => transferChannelOwner(selected.id, memberId),
                              'Ownership transferred',
                            )
                          }
                        />
                      )}
                      <SmallAction
                        label="Remove"
                        destructive
                        onPress={() =>
                          void runChannelAction(
                            () => removeChannelMember(selected.id, memberId),
                            'Member removed',
                          )
                        }
                      />
                    </View>
                  )}
                </View>
              );
            })}
            {canManageSelected && (
              <>
                <Text
                  style={{
                    marginTop: 24,
                    marginBottom: 8,
                    color: colors.foreground,
                    fontSize: 16,
                    fontWeight: '800',
                  }}
                >
                  Add people
                </Text>
                {people
                  .filter(
                    person =>
                      !(channelDetails?.members ?? []).includes(person.userId),
                  )
                  .map(person => (
                    <View
                      key={person.userId}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingVertical: 10,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            color: colors.foreground,
                            fontWeight: '700',
                          }}
                        >
                          {person.name}
                        </Text>
                        <Text
                          style={{
                            color: colors.mutedForeground,
                            fontSize: 12,
                          }}
                        >
                          {person.email}
                        </Text>
                      </View>
                      <SmallAction
                        label="Add"
                        onPress={() =>
                          void runChannelAction(
                            () => addChannelMember(selected.id, person.userId),
                            'Member added',
                          )
                        }
                      />
                    </View>
                  ))}
              </>
            )}
          </ScrollView>
        </Screen>
      </Modal>
    </Screen>
  );
}

function MenuAction({
  label,
  onPress,
  destructive = false,
}: {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        minHeight: 50,
        justifyContent: 'center',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          color: destructive ? colors.destructive : colors.foreground,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function SmallAction({
  label,
  onPress,
  destructive = false,
}: {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        borderRadius: 8,
        borderWidth: 1,
        borderColor: destructive ? colors.destructive : colors.border,
        paddingHorizontal: 10,
        paddingVertical: 7,
      }}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: '700',
          color: destructive ? colors.destructive : colors.foreground,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
