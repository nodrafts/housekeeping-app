import React, { useEffect, useMemo } from 'react';
import { Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  AuthStackParamList,
  AppStackParamList,
  StaffTabParamList,
  AdminTabParamList,
} from './types';
import { LoginScreen } from '../screens/LoginScreen';
import { RoomsListScreen } from '../screens/RoomsListScreen';
import { ScheduleScreen } from '../screens/ScheduleScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { RoomDetailsScreen } from '../screens/RoomDetailsScreen';
import { ReportIssueScreen } from '../screens/ReportIssueScreen';
import { useAuth } from '../modules/auth/useAuth';
import { useRole } from '../modules/auth/useRole';
import { useHotelStore } from '../modules/hotel/useHotelStore';
import { DEFAULT_HOTEL_CODE, getHotelDisplayName } from '../lib/propertyConfig';
import { colors, Font } from '../lib/theme';
import { Icon, IconName } from '../components/ui/Icon';
import { MessagingScreen } from '../screens/MessagingScreen';
import { useTranslation } from 'react-i18next';
import { OrganizationSelectScreen } from '../screens/OrganizationSelectScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { hasHotelPermission } from '../modules/auth/permissions';
import { ChatNotifications } from '../modules/chat/ChatNotifications';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const StaffTab = createBottomTabNavigator<StaffTabParamList>();
const AdminTab = createBottomTabNavigator<AdminTabParamList>();

const TAB_TRANSITION = {
  animation: 'timing' as const,
  config: {
    duration: 180,
  },
};

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  return (
    <View style={{ width: 60, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? colors.selected : 'transparent' }}>
      <Icon name={name} size={24} strokeWidth={focused ? 2.4 : 1.9} color={focused ? colors.primary : '#94a0b3'} />
    </View>
  );
}

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text style={{
      color: focused ? colors.primary : '#94a0b3',
      fontFamily: focused ? Font.semibold : Font.medium,
      fontSize: 12,
      lineHeight: 14,
    }}>
      {label}
    </Text>
  );
}

function useTabBarStyle() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'web' ? 14 : 0);

  return useMemo(
    () => ({
      backgroundColor: colors.card,
      borderTopColor: 'transparent',
      borderTopWidth: 0,
      borderRadius: 18,
      position: 'absolute' as const,
      left: 14,
      right: 14,
      bottom: 10,
      elevation: 0,
      shadowColor: '#121a28',
      shadowOpacity: 0.12,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 5 },
      height: Platform.OS === 'web' ? 70 : 64 + bottomInset,
      paddingBottom: Platform.OS === 'web' ? 5 : Math.max(9, bottomInset),
      paddingTop: Platform.OS === 'web' ? 5 : 7,
      borderWidth: 1,
      borderColor: 'rgba(18,26,40,0.07)',
    }),
    [bottomInset],
  );
}

function StaffTabNavigator() {
  const { t } = useTranslation();
  const tabBarStyle = useTabBarStyle();
  const { user } = useAuth();
  const canAccessChat = hasHotelPermission(user, 'perm_chat_access');
  return (
    <StaffTab.Navigator
      id="StaffTabs"
      initialRouteName="Housekeeping"
      screenOptions={{
        tabBarStyle,
        tabBarItemStyle: { marginHorizontal: 0, marginVertical: 0, borderRadius: 0 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#94a0b3',
        tabBarLabelStyle: { fontFamily: Font.medium, fontSize: 12, lineHeight: 14 },
        tabBarHideOnKeyboard: true,
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        lazy: false,
        freezeOnBlur: true,
        animation: 'shift',
        transitionSpec: TAB_TRANSITION,
      }}
    >
      <StaffTab.Screen
        name="Housekeeping"
        component={RoomsListScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="bed" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.housekeeping')} focused={focused} />,
        }}
      />
      <StaffTab.Screen
        name="Schedule"
        component={ScheduleScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="calendar" focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.schedule')} focused={focused} />,
        }}
      />
      {canAccessChat && (
        <StaffTab.Screen
          name="Chat"
          component={MessagingScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="chat" focused={focused} />
            ),
            tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.chat')} focused={focused} />,
          }}
        />
      )}
      <StaffTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="user" focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.profile')} focused={focused} />,
        }}
      />
    </StaffTab.Navigator>
  );
}

function AdminTabNavigator() {
  const { t } = useTranslation();
  const tabBarStyle = useTabBarStyle();
  const { user } = useAuth();
  const canAccessChat = hasHotelPermission(user, 'perm_chat_access');
  return (
    <AdminTab.Navigator
      id="AdminTabs"
      initialRouteName="Housekeeping"
      screenOptions={{
        tabBarStyle,
        tabBarItemStyle: { marginHorizontal: 0, marginVertical: 0, borderRadius: 0 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#94a0b3',
        tabBarLabelStyle: { fontFamily: Font.medium, fontSize: 12, lineHeight: 14 },
        tabBarHideOnKeyboard: true,
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        lazy: false,
        freezeOnBlur: true,
        animation: 'shift',
        transitionSpec: TAB_TRANSITION,
      }}
    >
      <AdminTab.Screen
        name="Housekeeping"
        component={RoomsListScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon name="bed" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.housekeeping')} focused={focused} />,
        }}
      />
      <AdminTab.Screen
        name="Schedule"
        component={ScheduleScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="calendar" focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.schedule')} focused={focused} />,
        }}
      />
      {canAccessChat && (
        <AdminTab.Screen
          name="Chat"
          component={MessagingScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon name="chat" focused={focused} />
            ),
            tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.chat')} focused={focused} />,
          }}
        />
      )}
      <AdminTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="user" focused={focused} />
          ),
          tabBarLabel: ({ focused }) => <TabLabel label={t('navigation.profile')} focused={focused} />,
        }}
      />
    </AdminTab.Navigator>
  );
}

function AppNavigator() {
  const { t } = useTranslation();
  const { isAdmin } = useRole();
  const { user } = useAuth();
  const { selectedHotel, setSelectedHotel } = useHotelStore();

  useEffect(() => {
    if (selectedHotel) return;
    const hotelCode =
      user?.hotelCode ?? user?.assignedHotels?.[0] ?? DEFAULT_HOTEL_CODE;
    setSelectedHotel({
      hotelCode,
      name: getHotelDisplayName(hotelCode, user?.hotelName),
    });
  }, [selectedHotel, setSelectedHotel, user]);

  return (
    <AppStack.Navigator
      id="AppStack"
      initialRouteName={isAdmin ? 'AdminTabs' : 'StaffTabs'}
      screenOptions={{
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        animation: 'slide_from_right',
        animationDuration: 220,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {isAdmin ? (
        <AppStack.Screen
          name="AdminTabs"
          component={AdminTabNavigator}
          options={{ headerShown: false }}
        />
      ) : (
        <AppStack.Screen
          name="StaffTabs"
          component={StaffTabNavigator}
          options={{ headerShown: false }}
        />
      )}
      <AppStack.Screen
        name="RoomDetails"
        component={RoomDetailsScreen}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="RoomsList"
        component={RoomsListScreen}
        options={{ title: t('navigation.housekeeping') }}
      />
      <AppStack.Screen
        name="ReportIssue"
        component={ReportIssueScreen}
        options={{ title: t('navigation.reportIssue') }}
      />
    </AppStack.Navigator>
  );
}

export function RootNavigator() {
  const { user, passwordChangeEmail, requiresOrganizationSelection } =
    useAuth();

  if (requiresOrganizationSelection) {
    return (
      <AuthStack.Navigator
        id="OrganizationAuthStack"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <AuthStack.Screen
          name="OrganizationSelect"
          component={OrganizationSelectScreen}
        />
      </AuthStack.Navigator>
    );
  }

  if (passwordChangeEmail) {
    return (
      <AuthStack.Navigator
        id="PasswordChangeAuthStack"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.card },
        }}
      >
        <AuthStack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
        />
      </AuthStack.Navigator>
    );
  }

  if (!user) {
    return (
      <AuthStack.Navigator
        id="AuthStack"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 180,
          contentStyle: { backgroundColor: colors.card },
        }}
      >
        <AuthStack.Screen name="Login" component={LoginScreen} />
        <AuthStack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
        />
      </AuthStack.Navigator>
    );
  }

  return (
    <>
      <ChatNotifications />
      <AppNavigator />
    </>
  );
}
