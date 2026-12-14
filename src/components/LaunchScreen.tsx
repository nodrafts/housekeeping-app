import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Text from './ui/AppText';
import { BrandLogo } from './ui/BrandLogo';
import { colors } from '../lib/theme';

export function LaunchScreen({ onComplete }: { onComplete: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const translateY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const animation = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver }),
      Animated.spring(scale, { toValue: 1, damping: 14, stiffness: 150, mass: 0.7, useNativeDriver }),
      Animated.timing(translateY, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver }),
    ]);
    animation.start();

    const timer = setTimeout(onComplete, 950);
    return () => {
      animation.stop();
      clearTimeout(timer);
    };
  }, [onComplete, opacity, scale, translateY]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <Animated.View style={{ alignItems: 'center', opacity, transform: [{ translateY }, { scale }] }}>
        <View style={{ width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.selected }}>
          <BrandLogo width={54} height={38} color={colors.primary} />
        </View>
        <Text style={{ marginTop: 18, color: colors.primary, fontFamily: 'Geist_700Bold', fontSize: 28, fontWeight: '800', letterSpacing: -0.8 }}>
          noDrafts
        </Text>
      </Animated.View>
    </View>
  );
}
