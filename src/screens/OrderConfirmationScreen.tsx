import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button } from '../components/Button';
import { colors, spacing, type } from '../theme';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderConfirmation'>;

export function OrderConfirmationScreen({ route, navigation }: Props) {
  const { orderId } = route.params;
  return (
    <View style={styles.root}>
      <Text style={type.label}>Order confirmed</Text>
      <Text style={[type.h1, { marginTop: 6 }]}>Thank you.</Text>
      <Text style={[type.body, { marginTop: 8, textAlign: 'center' }]}>
        Your order <Text style={{ fontFamily: 'Outfit_600SemiBold', color: colors.textDark }}>{orderId}</Text> is
        confirmed. We'll email you when it's on its way.
      </Text>
      <Button
        label="View my orders"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Account' })}
        style={{ marginTop: spacing.xl, alignSelf: 'stretch' }}
      />
      <Button
        label="Back to Home"
        variant="ghost"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
        style={{ marginTop: spacing.sm, alignSelf: 'stretch' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
});
