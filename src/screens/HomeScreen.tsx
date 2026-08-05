import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { ProductCard } from '../components/ProductCard';
import { colors, spacing, type } from '../theme';
import { fetchProducts, type Product } from '../lib/api';
import { useCart } from '../lib/CartContext';
import type { RootStackParamList, MainTabsParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabsParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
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
      setError(err.message || 'Could not load the collection.');
    } finally {
      setLoading(false);
    }
  }, [setCartProducts]);

  useEffect(() => { load(); }, [load]);

  return (
    <ScreenContainer onRefresh={load} refreshing={loading}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Est. 2026 · Handmade</Text>
        <Text style={styles.heroTitle}>
          Soulfull{'\n'}
          <Text style={styles.heroTitleItalic}>Bites.</Text>
        </Text>
        <Text style={[type.body, styles.heroSub]}>
          Artisanal, small-batch chocolates made with organic mountain botanicals. Every bite is a story told in cacao.
        </Text>
        <Button
          label="Shop the Collection"
          onPress={() => navigation.navigate('Shop')}
          style={{ alignSelf: 'flex-start', marginTop: spacing.md }}
        />
      </View>

      <Text style={[type.label, { marginTop: spacing.xl, marginBottom: spacing.sm }]}>Our Collection</Text>

      {loading && <ActivityIndicator color={colors.chocMid} style={{ marginTop: spacing.lg }} />}
      {!!error && <Text style={[type.body, { color: colors.danger }]}>{error}</Text>}

      {!loading && !error && (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={products}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ gap: spacing.md }}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              variant="rail"
              onPress={() => navigation.navigate('Product', { productId: item.id })}
            />
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: spacing.lg },
  eyebrow: { ...type.label, marginBottom: spacing.sm },
  heroTitle: { ...type.display, fontSize: 48, lineHeight: 50 },
  heroTitleItalic: { fontFamily: 'CormorantGaramond_500Medium_Italic', color: colors.chocMid },
  heroSub: { marginTop: spacing.sm, maxWidth: 280 },
});
