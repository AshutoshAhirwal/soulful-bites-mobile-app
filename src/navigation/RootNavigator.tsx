import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors, type } from '../theme';
import { useCart } from '../lib/CartContext';

import { HomeScreen } from '../screens/HomeScreen';
import { ShopScreen } from '../screens/ShopScreen';
import { CartScreen } from '../screens/CartScreen';
import { AccountScreen } from '../screens/AccountScreen';
import { ProductScreen } from '../screens/ProductScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { OrderConfirmationScreen } from '../screens/OrderConfirmationScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { FaqScreen } from '../screens/FaqScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import type { RootStackParamList, MainTabsParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabsParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.cream, card: colors.warmWhite, border: colors.border, primary: colors.chocDark },
};

function TabIcon({ label, focused, badge }: { label: string; focused: boolean; badge?: number }) {
  return (
    <View style={styles.tabIcon}>
      <View style={[styles.tabDot, { backgroundColor: focused ? colors.gold : 'transparent' }]} />
      <Text style={[type.bodySmall, styles.tabLabel, { color: focused ? colors.chocDark : colors.textLight }]}>
        {label}{badge ? ` (${badge})` : ''}
      </Text>
    </View>
  );
}

function MainTabs() {
  const { itemCount } = useCart();
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, tabBarShowLabel: false, tabBarStyle: styles.tabBar }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon label="Home" focused={focused} /> }} />
      <Tab.Screen name="Shop" component={ShopScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon label="Shop" focused={focused} /> }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon label="Bag" focused={focused} badge={itemCount} /> }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ tabBarIcon: ({ focused }) => <TabIcon label="You" focused={focused} /> }} />
    </Tab.Navigator>
  );
}

const headerOptions = {
  headerStyle: { backgroundColor: colors.cream },
  headerTintColor: colors.chocDark,
  headerTitleStyle: { fontFamily: 'CormorantGaramond_500Medium', fontSize: 18 },
  headerShadowVisible: false,
} as const;

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={headerOptions}>
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="Product" component={ProductScreen} options={{ title: '' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
        <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
        <Stack.Screen name="Faq" component={FaqScreen} options={{ title: 'FAQ' }} />
        <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'Review' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: { backgroundColor: colors.cream, borderTopColor: colors.border, height: 78, paddingTop: 8 },
  tabIcon: { alignItems: 'center', gap: 5 },
  tabDot: { width: 4, height: 4, borderRadius: 2 },
  tabLabel: { fontFamily: 'Outfit_600SemiBold', fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' },
});
