import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '../components/ui/BrandLogo';
import { colors, radii } from '../lib/theme';
import { useAuth } from '../modules/auth/useAuth';
import { AuthStackParamList } from '../navigation/types';
import { TopSafeArea } from '../components/layout/Screen';
import { PRIVACY_URL, SUPPORT_URL, TERMS_URL } from '../lib/legal';
import { Icon } from '../components/ui/Icon';
import { appLanguage, changeAppLanguage, type AppLanguage } from '../i18n';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { login, loading, error, passwordChanged, clearPasswordChanged } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => login({ email, password });

  React.useEffect(() => {
    if (!passwordChanged) return;
    setPassword('');
    return clearPasswordChanged;
  }, [clearPasswordChanged, passwordChanged]);
  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('profile.openLinkFailed'));
    }
  };

  const legalLinks = [
    { label: t('profile.terms'), url: TERMS_URL },
    { label: t('profile.privacy'), url: PRIVACY_URL },
    { label: t('profile.support'), url: SUPPORT_URL },
  ];
  const selectedLanguage = appLanguage();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
      <TopSafeArea color={colors.background} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 20 }}
          style={{ width: '100%', maxWidth: 430, alignSelf: 'center', backgroundColor: colors.background }}
        >
          <View style={{ flex: 1 }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <BrandLogo width={36} height={24} color={colors.primary} />
                <Text style={{ color: colors.primary, fontFamily: 'Geist_700Bold', fontSize: 20, fontWeight: '800' }}>noDrafts</Text>
              </View>
            </View>

            <View style={{ marginTop: 22, height: 50, flexDirection: 'row', padding: 3, borderRadius: radii.md, backgroundColor: '#e5ebf4' }}>
              {(['en', 'es'] as AppLanguage[]).map((language) => {
                const selected = selectedLanguage === language;
                return (
                  <TouchableOpacity
                    key={language}
                    onPress={() => void changeAppLanguage(language)}
                    accessibilityRole="button"
                    style={{ flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? colors.card : 'transparent', shadowColor: selected ? '#15213a' : 'transparent', shadowOpacity: selected ? 0.08 : 0, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}
                  >
                    <Text style={{ color: selected ? colors.foreground : colors.mutedForeground, fontFamily: selected ? 'Geist_600SemiBold' : 'Geist_500Medium', fontSize: 13, fontWeight: selected ? '700' : '500' }}>
                      {language === 'en' ? 'US  English' : 'MX  Español'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ marginTop: 52, alignItems: 'center' }}>
              <Text style={{ color: colors.foreground, fontFamily: 'Geist_700Bold', fontSize: 32, fontWeight: '800', letterSpacing: -0.7 }}>{t('auth.welcome')}</Text>
              <Text style={{ marginTop: 4, color: colors.mutedForeground, fontFamily: 'Geist_400Regular', fontSize: 14 }}>{t('auth.startShift')}</Text>
            </View>

            <View style={{ marginTop: 38 }}>
              <Text style={{ marginBottom: 9, color: colors.foreground, fontFamily: 'Geist_600SemiBold', fontSize: 13, fontWeight: '700' }}>{t('auth.email')}</Text>
              <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingLeft: 16, shadowColor: '#15213a', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }}>
                <Icon name="mail" size={20} color="#92a2bc" />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  placeholder={t('auth.emailPlaceholder')}
                  placeholderTextColor="#92a2bc"
                  style={{ flex: 1, height: 54, paddingHorizontal: 12, color: colors.foreground, fontFamily: 'Geist_400Regular', fontSize: 15, outlineStyle: 'none' } as object}
                />
              </View>

              <Text style={{ marginTop: 19, marginBottom: 9, color: colors.foreground, fontFamily: 'Geist_600SemiBold', fontSize: 13, fontWeight: '700' }}>{t('auth.password')}</Text>
              <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingLeft: 16, shadowColor: '#15213a', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }}>
                <Icon name="lock" size={20} color="#92a2bc" />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="current-password"
                  placeholder={t('auth.loginPasswordPlaceholder')}
                  placeholderTextColor="#92a2bc"
                  style={{ flex: 1, height: 54, paddingHorizontal: 12, color: colors.foreground, fontFamily: 'Geist_400Regular', fontSize: 15, outlineStyle: 'none' } as object}
                />
                <TouchableOpacity onPress={() => setShowPassword((current) => !current)} accessibilityRole="button" accessibilityLabel={t(showPassword ? 'auth.hide' : 'auth.show')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="eye" size={20} color="#92a2bc" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', marginTop: 9 }}>
                <Text style={{ color: colors.primary, fontFamily: 'Geist_600SemiBold', fontSize: 13, fontWeight: '700' }}>{t('auth.forgotPassword')}</Text>
              </TouchableOpacity>

              {passwordChanged ? <Text style={{ marginTop: 4, marginBottom: 10, textAlign: 'center', color: colors.success, fontFamily: 'Geist_600SemiBold', fontSize: 13, fontWeight: '700' }}>{t('auth.passwordChanged')}</Text> : null}
              {error ? <Text style={{ marginTop: 4, marginBottom: 10, textAlign: 'center', color: colors.destructive, fontFamily: 'Geist_500Medium', fontSize: 13, fontWeight: '600' }}>{t('auth.invalid')}</Text> : null}

              <TouchableOpacity onPress={handleLogin} disabled={loading} activeOpacity={0.82} style={{ height: 56, marginTop: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }}>
                {loading ? <ActivityIndicator color={colors.primaryForeground} /> : <Text style={{ color: colors.primaryForeground, fontFamily: 'Geist_700Bold', fontSize: 16, fontWeight: '800' }}>{t('auth.login')}</Text>}
                {!loading ? <Icon name="arrow-right" size={21} color={colors.primaryForeground} strokeWidth={2.5} /> : null}
              </TouchableOpacity>

              <Text style={{ marginTop: 27, textAlign: 'center', color: '#92a2bc', fontFamily: 'Geist_400Regular', fontSize: 12 }}>{t('auth.demo')}</Text>
            </View>

            <View style={{ marginTop: 'auto', paddingTop: 46, alignItems: 'center' }}>
              <Text style={{ textAlign: 'center', color: '#92a2bc', fontFamily: 'Geist_400Regular', fontSize: 11, lineHeight: 17 }}>
                {t('auth.terms')}
              </Text>
              <View style={{ marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
                {legalLinks.map((link) => (
                  <TouchableOpacity
                    key={link.url}
                    onPress={() => openLink(link.url)}
                    accessibilityRole="link"
                    style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 2 }}
                  >
                    <Text style={{ color: colors.mutedForeground, fontFamily: 'Geist_600SemiBold', fontSize: 12, fontWeight: '700' }}>
                      {link.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
