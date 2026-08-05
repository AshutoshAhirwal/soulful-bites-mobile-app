import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { colors, radii, spacing, type } from '../theme';
import { useAuth } from '../lib/AuthContext';
import { fetchMyOrders, type MyOrder } from '../lib/api';
import type { RootStackParamList, MainTabsParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Account'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function AccountScreen({ navigation }: Props) {
  const { user, booting, logout } = useAuth();
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyOrders();
      setOrders(data.orders);
    } catch (err: any) {
      setError(err.message || 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (booting) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator color={colors.chocMid} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={type.h1}>Your account.</Text>
        <Text style={[type.body, { textAlign: 'center', marginTop: 8, marginBottom: spacing.lg }]}>
          Sign in to see your order history and leave reviews.
        </Text>
        <Button label="Sign In" onPress={() => navigation.navigate('Login')} style={{ alignSelf: 'stretch' }} />
        <Button label="Create Account" variant="ghost" onPress={() => navigation.navigate('Register')} style={{ alignSelf: 'stretch', marginTop: spacing.sm }} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user.name)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={type.h3}>{user.name}</Text>
          <Text style={type.bodySmall}>{user.email}</Text>
        </View>
      </View>

      <Text style={[type.label, styles.sectionLabel]}>Order history</Text>

      {loading && <ActivityIndicator color={colors.chocMid} style={{ marginTop: spacing.lg }} />}
      {!!error && <Text style={[type.body, { color: colors.danger, paddingHorizontal: spacing.lg }]}>{error}</Text>}

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        onRefresh={load}
        refreshing={loading}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 140 }}
        ListEmptyComponent={!loading ? <Text style={type.body}>No orders yet.</Text> : null}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.orderTop}>
              <Text style={type.label}>{item.id}</Text>
              <StatusPill status={item.status} />
            </View>
            <Text style={type.body}>{item.itemsText}</Text>
            <View style={styles.orderBottom}>
              <Text style={type.bodySmall}>{new Date(item.createdAt).toLocaleDateString('en-IN')}</Text>
              <Text style={type.price}>{item.totalDisplay}</Text>
            </View>
            {item.status === 'delivered' && (
              <Button
                label="Leave a review"
                variant="ghost"
                onPress={() => navigation.navigate('Review', { orderId: item.id, customerName: item.customerName })}
                style={{ marginTop: spacing.sm, height: 40 }}
              />
            )}
          </View>
        )}
      />

      <Button label="Sign Out" variant="ghost" onPress={logout} style={styles.signOut} />
    </View>
  );
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase() || '').join('');
}

function StatusPill({ status }: { status: string }) {
  const done = status === 'delivered';
  return (
    <View style={styles.statusPill}>
      <View style={[styles.statusDot, { backgroundColor: done ? colors.success : colors.gold }]} />
      <Text style={[type.bodySmall, { fontFamily: 'Outfit_600SemiBold', color: done ? colors.success : colors.chocMid, textTransform: 'capitalize' }]}>
        {status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  center: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, margin: spacing.lg,
    padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.warmWhite,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: colors.chocDark,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: 'CormorantGaramond_600SemiBold', color: colors.warmWhite, fontSize: 18 },
  sectionLabel: { paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  orderCard: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.sm },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  signOut: { marginHorizontal: spacing.lg, marginTop: spacing.sm },
});
