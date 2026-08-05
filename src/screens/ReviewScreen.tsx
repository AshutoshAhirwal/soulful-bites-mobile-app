import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { colors, radii, spacing, type } from '../theme';
import { submitReview } from '../lib/api';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Review'>;

export function ReviewScreen({ route, navigation }: Props) {
  const { orderId, customerName } = route.params;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (rating === 0) {
      Alert.alert('Add a rating', 'Tap a star to rate this order.');
      return;
    }
    if (comment.trim().length < 12) {
      Alert.alert('Tell us a bit more', 'Reviews need at least 12 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await submitReview({ orderId, customerName, rating, comment: comment.trim() });
      Alert.alert('Thank you', 'Your review was posted.');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Could not post review', err.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={type.label}>Verified buyer · {orderId}</Text>
      <Text style={[type.h1, { marginTop: 4 }]}>Voice of the Soul.</Text>
      <Text style={[type.body, { marginTop: 6 }]}>Reviews open once an order is marked delivered, so the shop stays trustworthy.</Text>

      <Text style={[type.label, { marginTop: spacing.xl, marginBottom: spacing.sm }]}>How was the bite?</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setRating(n)} hitSlop={8}>
            <Text style={[styles.star, { color: n <= rating ? colors.gold : colors.border }]}>★</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[type.label, { marginTop: spacing.lg, marginBottom: spacing.sm }]}>Your review</Text>
      <TextInput
        style={styles.textarea}
        value={comment}
        onChangeText={setComment}
        placeholder="Tell us where you were when you ate it…"
        placeholderTextColor={colors.textLight}
        multiline
      />

      <Button label="Post review" loading={submitting} onPress={handleSubmit} style={{ marginTop: spacing.lg }} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: spacing.sm },
  star: { fontFamily: 'CormorantGaramond_400Regular', fontSize: 34 },
  textarea: {
    minHeight: 100, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md,
    padding: spacing.md, fontFamily: 'Outfit_400Regular', fontSize: 14, color: colors.textDark,
    backgroundColor: colors.warmWhite, textAlignVertical: 'top',
  },
});
