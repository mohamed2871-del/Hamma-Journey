import { ActivityIndicator, Dimensions, StatusBar, StyleSheet, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  initialWindowMetrics,
  type Metrics,
} from 'react-native-safe-area-context';

import { WebPwaHead } from './src/components/WebPwaHead';
import { FinanceProvider, useFinance } from './src/constants/currency';
import { AppNavigator } from './src/navigation/AppNavigator';
import { colors } from './src/theme/colors';

const windowFrame = Dimensions.get('window');
const fallbackSafeAreaMetrics: Metrics = {
  frame: {
    height: windowFrame.height,
    width: windowFrame.width,
    x: 0,
    y: 0,
  },
  insets: {
    bottom: 0,
    left: 0,
    right: 0,
    top: 0,
  },
};

function AppContent() {
  const { isHydrated } = useFinance();

  if (!isHydrated) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Chargement des données...</Text>
      </View>
    );
  }

  return <AppNavigator />;
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? fallbackSafeAreaMetrics}>
      <FinanceProvider>
        <WebPwaHead />
        <StatusBar backgroundColor={colors.background} barStyle="light-content" />
        <AppContent />
      </FinanceProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 14,
  },
});
