import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { colors, radii, spacing, type } from '../theme';
import { fetchProducts, firstProductImage, type Product } from '../lib/api';
import { useCart } from '../lib/CartContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Product'>;

export function ProductScreen({ route, navigation }: Props) {
  const { productId } = route.params;
  const { add, setProducts } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const all = await fetchProducts();
        setProducts(all);
        setProduct(all.find((p) => p.id === productId) || null);
      } finally {
        setLoading(false);
      }
    })();
  }, [productId, setProducts]);

  if (loading) {
    return (
      <ScreenContainer scroll={false} style={styles.center}>
        <ActivityIndicator color={colors.chocMid} />
      </ScreenContainer>
    );
  }

  if (!product) {
    return (
      <ScreenContainer scroll={false} style={styles.center}>
        <Text style={type.body}>This chocolate isn't in the collection anymore.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Image source={{ uri: firstProductImage(product) }} style={styles.image} resizeMode="cover" />

      <View style={styles.headRow}>
        <Text style={[type.h1, { flex: 1 }]}>{product.name}</Text>
        <Text style={type.price}>₹{product.price}</Text>
      </View>

      {!!product.flavor_note && (
        <View style={styles.pill}><Text style={styles.pillText}>{product.flavor_note}</Text></View>
      )}

      <Text style={[type.body, { marginTop: spacing.md }]}>{product.description}</Text>

      {!!product.ingredients && (
        <View style={{ marginTop: spacing.lg }}>
          <Text style={type.label}>Honest Ingredients</Text>
          <Text style={[type.body, { marginTop: 6 }]}>{product.ingredients}</Text>
        </View>
      )}

      <View style={styles.qtyRow}>
        <View style={styles.stepper}>
          <Pressable style={styles.stepBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
            <Text style={styles.stepBtnText}>–</Text>
          </Pressable>
          <Text style={styles.qtyValue}>{qty}</Text>
          <Pressable style={styles.stepBtn} onPress={() => setQty((q) => Math.min(9, q + 1))}>
            <Text style={styles.stepBtnText}>+</Text>
          </Pressable>
        </View>
      </View>

      <Button
        label={justAdded ? 'Added ✓' : `Add to Cart · ₹${product.price * qty}`}
        variant={justAdded ? 'gold' : 'primary'}
        onPress={() => {
          add(product.id, qty);
          setJustAdded(true);
          setTimeout(() => setJustAdded(false), 1200);
        }}
        style={{ marginTop: spacing.xl }}
      />
      <Button
        label="Go to Cart"
        variant="ghost"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Cart' })}
        style={{ marginTop: spacing.sm }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', aspectRatio: 1.1, borderRadius: radii.lg, backgroundColor: colors.warmWhite, marginBottom: spacing.md },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  pill: {
    alignSelf: 'flex-start', marginTop: spacing.sm, paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: radii.pill, backgroundColor: colors.warmWhite, borderWidth: 1, borderColor: colors.border,
  },
  pillText: { ...type.bodySmall, color: colors.chocDark, fontFamily: 'Outfit_500Medium' },
  qtyRow: { marginTop: spacing.xl },
  stepper: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill,
  },
  stepBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { fontFamily: 'CormorantGaramond_500Medium', fontSize: 22, color: colors.chocDark },
  qtyValue: { fontFamily: 'Outfit_500Medium', fontSize: 15, minWidth: 22, textAlign: 'center', color: colors.textDark },
});
