import type { ComponentProps } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { StyleSheet } from 'react-native';

import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { DebtsScreen } from '../screens/DebtsScreen';
import { GymScreen } from '../screens/GymScreen';
import { GoalsScreen } from '../screens/GoalsScreen';
import { PrayersScreen } from '../screens/PrayersScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { colors } from '../theme/colors';
import type { RootTabParamList } from './types';

type IconName = ComponentProps<typeof Ionicons>['name'];

const Tab = createBottomTabNavigator<RootTabParamList>();

const icons: Record<keyof RootTabParamList, IconName> = {
  Dashboard: 'wallet-outline',
  AddTransaction: 'add-circle-outline',
  Analytics: 'pulse-outline',
  Debts: 'alert-circle-outline',
  Gym: 'fitness-outline',
  Goals: 'trophy-outline',
  Prayers: 'moon-outline',
  Settings: 'person-circle-outline',
};

const navigationTheme: Theme = {
  ...DarkTheme,
  dark: true,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    border: colors.border,
    card: colors.background,
    notification: colors.danger,
    primary: colors.primary,
    text: colors.text,
  },
};

export function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.tabInactive,
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={color} name={icons[route.name]} size={size} />
          ),
          tabBarLabelStyle: {
            fontSize: 9,
            fontWeight: '800',
            letterSpacing: 0,
          },
          tabBarStyle: {
            backgroundColor: colors.glassStrong,
            borderColor: colors.border,
            borderRadius: 8,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderWidth: StyleSheet.hairlineWidth,
            bottom: 12,
            elevation: 24,
            height: 80,
            left: 16,
            paddingBottom: 14,
            paddingTop: 8,
            position: 'absolute',
            right: 16,
            shadowColor: colors.shadow,
            shadowOffset: {
              height: 16,
              width: 0,
            },
            shadowOpacity: 0.42,
            shadowRadius: 24,
          },
          tabBarItemStyle: {
            borderRadius: 8,
            marginHorizontal: 2,
          },
        })}
      >
        <Tab.Screen
          component={DashboardScreen}
          name="Dashboard"
          options={{ title: 'Accueil' }}
        />
        <Tab.Screen
          component={AddTransactionScreen}
          name="AddTransaction"
          options={{ title: 'Ajouter' }}
        />
        <Tab.Screen
          component={AnalyticsScreen}
          name="Analytics"
          options={{ title: 'Analyse' }}
        />
        <Tab.Screen component={GoalsScreen} name="Goals" options={{ title: 'Épargne' }} />
        <Tab.Screen component={DebtsScreen} name="Debts" options={{ title: 'Dettes' }} />
        <Tab.Screen component={GymScreen} name="Gym" options={{ title: 'Gym' }} />
        <Tab.Screen component={PrayersScreen} name="Prayers" options={{ title: 'Prières' }} />
        <Tab.Screen
          component={SettingsScreen}
          name="Settings"
          options={{ title: 'Mensualité' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
