import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AuthProvider } from './src/modules/auth/AuthProvider';
import { queryClient } from './src/lib/queryClient';

import { HotelProvider } from './src/modules/hotel/useHotelStore';
import { loadAppLanguage } from './src/i18n';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LaunchScreen } from './src/components/LaunchScreen';
import { Font } from './src/lib/theme';

export default function App() {
  const [showLaunch, setShowLaunch] = React.useState(process.env.NODE_ENV !== 'test');

  useEffect(() => {
    loadAppLanguage().catch(() => undefined);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.fontFamily = Font.regular;
      document.body.style.fontFamily = Font.regular;
      document.body.style.fontSynthesis = 'none';
    }
    if (process.env.NODE_ENV !== 'test') {
      try {
        const fontModule = require('expo-font');
        const geist = require('@expo-google-fonts/geist');
        fontModule.loadAsync({
          Geist_400Regular: geist.Geist_400Regular,
          Geist_500Medium: geist.Geist_500Medium,
          Geist_600SemiBold: geist.Geist_600SemiBold,
          Geist_700Bold: geist.Geist_700Bold,
        }).catch(() => undefined);
      } catch {
        // Font loading is optional; platform defaults remain available as a fallback.
      }
    }
  }, []);

  return (
    <SafeAreaProvider>
      {showLaunch ? <LaunchScreen onComplete={() => setShowLaunch(false)} /> : (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <HotelProvider>
              <NavigationContainer>
                <RootNavigator />
              </NavigationContainer>
            </HotelProvider>
          </AuthProvider>
        </QueryClientProvider>
      )}
    </SafeAreaProvider>
  );
}
