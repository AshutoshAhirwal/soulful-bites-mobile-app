import React from 'react';
import { Pressable, View, Text, Image, StyleSheet } from 'react-native';
import { colors, radii, type } from '../theme';
import { firstProductImage, type Product } from '../lib/api';

type Props = {
  product: Product;
  onPress: () => void;
  variant?: 'rail' | 'grid';
};

export function ProductCard({ product, onPress, variant = 'grid' }: Props) {
  const isRail = variant === 'rail';
  return (
    <Pressable onPress={onPress} style={[styles.card, isRail ? styles.railCard : styles.gridCard]}>
      <Image source={{ uri: firstProductImage(product) }} style={styles.image} resizeMode="cover" />
      <Text style={type.h3} numberOfLines={1}>{product.name}</Text>
      {!!product.flavor_note && (
        <Text style={[type.bodySmall, { marginTop: -4 }]} numberOfLines={1}>{product.flavor_note}</Text>
      )}
      <Text style={type.price}>₹{product.price}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: 4 },
  railCard: { width: 150 },
  gridCard: { flex: 1 },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.md,
    backgroundColor: colors.warmWhite,
    marginBottom: 6,
  },
});
