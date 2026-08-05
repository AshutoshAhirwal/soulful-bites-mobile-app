import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, FlatList } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import { colors, radii, spacing, type } from '../theme';
import { Button } from '../components/Button';
import { useCart } from '../lib/CartContext';
import { firstProductImage } from '../lib/api';
import type { RootStackParamList, MainTabsParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Cart'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function CartScreen({ navigation }: Props) {
  const { lines, products, setQty, subtotal } = useCart();
  const entries = Object.entries(lines).filter(([, qty]) => qty > 0);
  const shipping = subtotal > 0 && subtotal < 999 ? 79 : 0;

  if (entries.length === 0) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={type.h2}>Your bag is empty.</Text>
        <Text style={[type.body, { textAlign: 'center', marginTop: 6, marginBottom: spacing.lg }]}>
          Go find something worth melting for.
        </Text>
        <Button label="Shop the Collection" onPress={() => navigation.navigate('Shop')} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text style={[type.h1, styles.header]}>Your Bag.</Text>
      <FlatList
        data={entries}
        keyExtractor={([id]) => id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 200 }}
        renderItem={({ item: [id, qty] }) => {
          const product = products.find((p) => p.id === id);
          if (!product) return null;
          return (
            <View style={styles.row}>
              <Image source={{ uri: firstProductImage(product) }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <View style={styles.rowTop}>
                  <Text style={type.h3} numberOfLines={1}>{product.name}</Text>
                  <Text style={type.price}>₹{product.price * qty}</Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable style={styles.stepBtn} onPress={() => setQty(id, qty - 1)}>
                    <Text style={styles.stepBtnText}>–</Text>
                  </Pressable>
                  <Text style={styles.qtyValue}>{qty}</Text>
                  <Pressable style={styles.stepBtn} onPress={() => setQty(id, qty + 1)}>
                    <Text style={styles.stepBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          <View style={styles.totals}>
            <View style={styles.totalsRow}>
              <Text style={type.bodySmall}>Subtotal</Text>
              <Text style={type.body}>₹{subtotal}</Text>
            </View>
            <View style={styles.totalsRow}>
              <Text style={type.bodySmall}>Shipping</Text>
              <Text style={type.body}>{shipping ? `₹${shipping}` : 'Free'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.totalsRow}>
              <Text style={[type.label, { color: colors.textDark }]}>Total</Text>
              <Text style={type.price}>₹{subtotal + shipping}</Text>
            </View>
            <Button label="Checkout" onPress={() => navigation.navigate('Checkout')} style={{ marginTop: spacing.lg }} />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  center: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  thumb: { width: 68, height: 68, borderRadius: radii.md, backgroundColor: colors.warmWhite },
  stepper: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginTop: spacing.sm,
    borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill,
  },
  stepBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { fontFamily: 'CormorantGaramond_500Medium', fontSize: 18, color: colors.chocDark },
  qtyValue: { fontFamily: 'Outfit_500Medium', fontSize: 13, minWidth: 18, textAlign: 'center', color: colors.textDark },
  totals: { marginTop: spacing.lg, padding: spacing.lg, borderRadius: radii.lg, backgroundColor: colors.warmWhite },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
});
