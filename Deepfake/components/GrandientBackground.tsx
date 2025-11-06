import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Animated, Easing } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import colors from '@/constants/colors';
import { useEffect, useRef } from 'react';

export default function GradientBackground() {
  const { isDark } = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 8000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 8000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [animatedValue]);

  const gradientColors: [string, string, string] = isDark 
    ? [colors.dark.gradientStart, colors.dark.gradientEnd, '#1e3a8a']
    : [colors.light.gradientStart, colors.light.gradientEnd, '#dbeafe'];

  return (
    <Animated.View style={StyleSheet.absoluteFillObject}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
    </Animated.View>
  );
}
