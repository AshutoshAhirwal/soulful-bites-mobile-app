import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import { colors, spacing, type } from '../theme';
import { ProductCard } from '../components/ProductCard';
import { fetchProducts, type Product } from '../lib/api';
import { useCart } from '../lib/CartContext';
import type { RootStackParamList, MainTabsParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Shop'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ShopScreen({ navigation }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setProducts: setCartProducts } = useCart();

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchProducts();
      setProducts(data);
      setCartProducts(data);
    } catch (err: any) {
      setError(err.message || 'Could not load the shop.');
    } finally {
      setLoading(false);
    }
  }, [setCartProducts]);

  useEffect(() => { load(); }, [load]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={type.label}>Artisanal Store</Text>
        <Text style={[type.h1, { marginTop: 4 }]}>Chocolate for the Soul.</Text>
        <Text style={[type.body, { marginTop: 6 }]}>Small-batch, handmade bars shipped fresh from our kitchen to yours.</Text>
      </View>

      {loading && <ActivityIndicator color={colors.chocMid} style={{ marginTop: spacing.xl }} />}
      {!!error && <Text style={[type.body, { color: colors.danger, paddingHorizontal: spacing.lg }]}>{error}</Text>}

      {!loading && !error && (
        <FlatList
          data={products}
          keyExtractor={(p) => p.id}
          numColumns={2}
          onRefresh={load}
          refreshing={loading}
          columnWrapperStyle={{ gap: spacing.md }}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('Product', { productId: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  grid: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
});
