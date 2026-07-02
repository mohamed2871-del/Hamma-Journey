import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';

import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';

type ScreenScaffoldProps = {
  children: ReactNode;
  scroll?: boolean;
  subtitle?: string;
  title: string;
};

export function ScreenScaffold({
  children,
  scroll = true,
  subtitle,
  title,
}: ScreenScaffoldProps) {
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      duration: 420,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  const content = (
    <Animated.View
      style={[
        styles.content,
        {
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.appName}>Hamma Journey</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {children}
    </Animated.View>
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View pointerEvents="none" style={styles.topGlow} />
      <View pointerEvents="none" style={styles.sideGlow} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 190,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    marginBottom: 24,
  },
  appName: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 39,
  },
  subtitle: {
    color: colors.secondaryText,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    writingDirection: 'auto',
  },
  topGlow: {
    backgroundColor: colors.primaryGlow,
    height: 1,
    left: 24,
    position: 'absolute',
    right: 24,
    top: 0,
  },
  sideGlow: {
    backgroundColor: colors.purpleMuted,
    height: 220,
    opacity: 0.28,
    position: 'absolute',
    right: -120,
    top: 18,
    transform: [{ rotate: '-18deg' }],
    width: 180,
  },
});
