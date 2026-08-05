import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { colors, spacing, type } from '../theme';
import { fetchFaqs, type FaqItem } from '../lib/api';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Faq'>;

export function FaqScreen(_props: Props) {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFaqs()
      .then(setFaqs)
      .catch((err) => setError(err.message || 'Could not load FAQs.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScreenContainer>
      <Text style={type.label}>Support</Text>
      <Text style={[type.h1, { marginTop: 4, marginBottom: spacing.lg }]}>Ask us anything.</Text>

      {loading && <ActivityIndicator color={colors.chocMid} />}
      {!!error && <Text style={[type.body, { color: colors.danger }]}>{error}</Text>}

      {faqs.map((f) => {
        const open = openId === f.id;
        return (
          <Pressable key={f.id} style={styles.row} onPress={() => setOpenId(open ? null : f.id)}>
            <View style={styles.rowTop}>
              <Text style={[type.h3, { flex: 1 }]}>{f.question}</Text>
              <Text style={styles.mark}>{open ? '–' : '+'}</Text>
            </View>
            {open && <Text style={[type.body, { marginTop: 8 }]}>{f.answer}</Text>}
          </Pressable>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: spacing.md },
  rowTop: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.md },
  mark: { fontFamily: 'CormorantGaramond_500Medium', fontSize: 18, color: colors.chocMid },
});
