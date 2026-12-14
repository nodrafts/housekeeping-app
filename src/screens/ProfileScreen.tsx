import React from 'react';
import { Alert, Linking, ScrollView, TouchableOpacity, View } from 'react-native';
import Text from '../components/ui/AppText';
import { useTranslation } from 'react-i18next';
import { Screen } from '../components/layout/Screen';
import { HotelSelector } from '../components/HotelSelector';
import { Icon, type IconName } from '../components/ui/Icon';
import { Card } from '../components/ui/Card';
import { BigButton } from '../components/ui/BigButton';
import { useAuth } from '../modules/auth/useAuth';
import { useHotelStore } from '../modules/hotel/useHotelStore';
import { useRole } from '../modules/auth/useRole';
import { appLanguage, changeAppLanguage, type AppLanguage } from '../i18n';
import { colors } from '../lib/theme';
import { getHotelDisplayName } from '../lib/propertyConfig';
import { PRIVACY_URL, SUPPORT_URL, TERMS_URL } from '../lib/legal';

function initials(name?: string | null) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ND';
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
}

type LinkRowProps = {
  icon: IconName;
  label: string;
  description: string;
  onPress?: () => void;
  last?: boolean;
};

function LinkRow({ icon, label, description, onPress, last = false }: LinkRowProps) {
  return (
    <TouchableOpacity
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'link' : 'text'}
      style={{
        minHeight: 68,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.border,
      }}
    >
      <View style={{ width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.selected, marginRight: 12 }}>
        <Icon name={icon} size={19} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: colors.foreground }}>{label}</Text>
        <Text style={{ marginTop: 2, fontSize: 12, color: colors.mutedForeground }} numberOfLines={1}>{description}</Text>
      </View>
      {onPress ? <Text style={{ marginLeft: 10, fontSize: 22, color: colors.mutedForeground }}>{'›'}</Text> : null}
    </TouchableOpacity>
  );
}

export function ProfileScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { selectedHotel, setSelectedHotel } = useHotelStore();
  const { isAdmin } = useRole();

  const hotelName = getHotelDisplayName(selectedHotel?.hotelCode ?? user?.hotelCode, selectedHotel?.name ?? user?.hotelName) || '-';
  const hotelCode = selectedHotel?.hotelCode ?? user?.hotelCode ?? '-';

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('profile.openLinkFailed'));
    }
  };

  const handleLogout = () => {
    setSelectedHotel(null);
    logout();
  };

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingTop: 12, paddingBottom: 120, gap: 16 }}
      >
        <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6, color: colors.foreground }}>
          {t('profile.title')}
        </Text>

        <Card style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 58, height: 58, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.primaryForeground, fontSize: 20, fontWeight: '800' }}>{initials(user?.name)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 20, lineHeight: 26, fontWeight: '700', color: colors.foreground }} numberOfLines={1}>
                {user?.name ?? t('profile.employee')}
              </Text>
              <View style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Icon name="bed" size={14} color={colors.mutedForeground} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: colors.foreground }}>
                  {t(isAdmin ? 'settings.admin' : 'settings.staff')}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        <View>
          <Text style={{ marginHorizontal: 4, marginBottom: 8, fontSize: 12, fontWeight: '800', letterSpacing: 0.7, color: colors.mutedForeground }}>
            {t('profile.language')}
          </Text>
          <View
            style={{
              height: 58,
              flexDirection: 'row',
              padding: 4,
              borderRadius: 12,
              backgroundColor: colors.muted,
              borderWidth: 1,
              borderColor: 'rgba(18, 26, 40, 0.04)',
            }}
          >
            {(['en', 'es'] as AppLanguage[]).map((language) => {
              const selected = appLanguage() === language;
              return (
                <TouchableOpacity
                  key={language}
                  onPress={() => changeAppLanguage(language)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={{
                    flex: 1,
                    borderRadius: 9,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: selected ? colors.card : 'transparent',
                    ...(selected
                      ? {
                          shadowColor: colors.foreground,
                          shadowOpacity: 0.1,
                          shadowRadius: 7,
                          shadowOffset: { width: 0, height: 2 },
                          elevation: 2,
                        }
                      : {}),
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '700', color: selected ? colors.foreground : colors.mutedForeground }}>
                    {language === 'en' ? 'US  English' : 'MX  Español'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View>
          <Text style={{ marginHorizontal: 4, marginBottom: 8, fontSize: 12, fontWeight: '800', letterSpacing: 0.7, color: colors.mutedForeground }}>
            {t('profile.hotel')}
          </Text>
          <Card style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.primaryForeground, fontSize: 20, fontWeight: '800' }}>{hotelName.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }} numberOfLines={1}>{hotelName}</Text>
                <Text style={{ marginTop: 2, fontSize: 13, color: colors.mutedForeground }}>{hotelCode}</Text>
              </View>
            </View>
            <View style={{ marginTop: 14 }}>
              <HotelSelector trigger="change" onHotelChange={() => undefined} />
            </View>
          </Card>
        </View>

        <Card style={{ paddingHorizontal: 16 }}>
          <LinkRow
            icon="fingerprint"
            label={t('profile.unlockNone')}
            description={t('profile.unlockNoneDescription')}
          />
          <LinkRow
            icon="lifebuoy"
            label={t('profile.support')}
            description={t('profile.supportDescription')}
            onPress={() => openLink(SUPPORT_URL)}
          />
          <LinkRow
            icon="shield"
            label={t('profile.privacy')}
            description={t('profile.privacyDescription')}
            onPress={() => openLink(PRIVACY_URL)}
          />
          <LinkRow
            icon="document"
            label={t('profile.terms')}
            description={t('profile.termsDescription')}
            onPress={() => openLink(TERMS_URL)}
            last
          />
        </Card>

        <BigButton label={t('common.logout')} icon="logout" variant="danger" onPress={handleLogout} />

        <View style={{ alignItems: 'center', gap: 4, opacity: 0.65 }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: colors.mutedForeground }}>noDrafts</Text>
          <Text style={{ fontSize: 12, color: colors.mutedForeground }}>v1.0.0 · {user?.email ?? ''}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
