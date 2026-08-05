import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { colors, radii, spacing, type } from '../theme';
import { useAuth } from '../lib/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Could not sign in', err.message || 'Check your email and password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={type.h1}>Welcome back.</Text>
      <Text style={[type.body, { marginTop: 6 }]}>Sign in to see your orders and reorder your favorites.</Text>

      <View style={{ marginTop: spacing.xl }}>
        <Text style={type.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholderTextColor={colors.textLight}
        />
      </View>
      <View style={{ marginTop: spacing.md }}>
        <Text style={type.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor={colors.textLight}
        />
      </View>

      <Button label="Sign In" loading={loading} onPress={handleLogin} style={{ marginTop: spacing.xl }} />
      <Button label="Create an account" variant="ghost" onPress={() => navigation.replace('Register')} style={{ marginTop: spacing.sm }} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  input: {
    marginTop: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm,
    paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'Outfit_400Regular', fontSize: 14,
    color: colors.textDark, backgroundColor: colors.warmWhite,
  },
});
