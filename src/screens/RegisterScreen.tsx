import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { colors, radii, spacing, type } from '../theme';
import { useAuth } from '../lib/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing details', 'Name, email and password are required.');
      return;
    }
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, phone: phone.trim() });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Could not create account', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={type.h1}>Join SoulfullBites.</Text>
      <Text style={[type.body, { marginTop: 6 }]}>Create an account to track your orders.</Text>

      <Field label="Name" value={name} onChangeText={setName} />
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />

      <Button label="Create Account" loading={loading} onPress={handleRegister} style={{ marginTop: spacing.xl }} />
      <Button label="I already have an account" variant="ghost" onPress={() => navigation.replace('Login')} style={{ marginTop: spacing.sm }} />
    </ScreenContainer>
  );
}

function Field(props: {
  label: string; value: string; onChangeText: (v: string) => void;
  autoCapitalize?: 'none' | 'sentences'; keyboardType?: 'default' | 'email-address' | 'phone-pad'; secureTextEntry?: boolean;
}) {
  const { label, ...rest } = props;
  return (
    <View style={{ marginTop: spacing.md }}>
      <Text style={type.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={colors.textLight} {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    marginTop: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm,
    paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'Outfit_400Regular', fontSize: 14,
    color: colors.textDark, backgroundColor: colors.warmWhite,
  },
});
