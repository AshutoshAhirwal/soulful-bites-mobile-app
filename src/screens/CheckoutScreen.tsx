import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { colors, radii, spacing, type } from '../theme';
import { useCart } from '../lib/CartContext';
import { useAuth } from '../lib/AuthContext';
import { checkoutCreateOrder, checkoutVerifyPayment } from '../lib/api';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export function CheckoutScreen({ navigation }: Props) {
  const { lines, subtotal, clear } = useCart();
  const { user } = useAuth();
  const shipping = subtotal > 0 && subtotal < 999 ? 79 : 0;
  const total = subtotal + shipping;

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);

  async function handlePay() {
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Missing details', 'Name, email, phone and address are required.');
      return;
    }

    setPlacing(true);
    try {
      const bagItems = Object.entries(lines)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ id, qty }));

      const created = await checkoutCreateOrder({
        user_name: name.trim(),
        user_email: email.trim(),
        user_phone: phone.trim(),
        user_address: address.trim(),
        user_city: city.trim(),
        user_zip: zip.trim(),
        user_note: note.trim(),
        bag_items: bagItems,
      });

      const result = await RazorpayCheckout.open({
        key: created.keyId,
        amount: created.amount,
        currency: 'INR',
        order_id: created.razorpayOrderId,
        name: 'SoulfullBites',
        description: `Order ${created.orderId}`,
        prefill: { name: name.trim(), email: email.trim(), contact: phone.trim() },
        theme: { color: colors.chocDark },
      });

      await checkoutVerifyPayment({
        order_id: created.orderId,
        razorpay_order_id: result.razorpay_order_id,
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_signature: result.razorpay_signature,
      });

      clear();
      navigation.replace('OrderConfirmation', { orderId: created.orderId });
    } catch (err: any) {
      // RazorpayCheckout rejects with { code, description } on cancel/failure
      const message = err?.description || err?.message || 'Something went wrong. Please try again.';
      Alert.alert('Payment not completed', message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={type.h1}>Checkout</Text>

      <Field label="Full name" value={name} onChangeText={setName} />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Address" value={address} onChangeText={setAddress} multiline />
      <View style={styles.pair}>
        <Field label="City" value={city} onChangeText={setCity} style={{ flex: 1 }} />
        <Field label="PIN" value={zip} onChangeText={setZip} keyboardType="number-pad" style={{ flex: 1 }} />
      </View>
      <Field label="Note (optional)" value={note} onChangeText={setNote} multiline />

      <View style={styles.summary}>
        <Text style={type.bodySmall}>{Object.keys(lines).length} item(s)</Text>
        <Text style={type.price}>₹{total}</Text>
      </View>

      <Button
        label={placing ? 'Placing order…' : `Pay ₹${total}`}
        loading={placing}
        onPress={handlePay}
        style={{ marginTop: spacing.lg }}
      />
      <Text style={styles.footnote}>Payments handled by Razorpay. UPI, cards and netbanking.</Text>
    </ScreenContainer>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences';
  multiline?: boolean;
  style?: any;
}) {
  const { label, style, ...rest } = props;
  return (
    <View style={[styles.field, style]}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        style={[styles.input, props.multiline && { height: 72, textAlignVertical: 'top' }]}
        placeholderTextColor={colors.textLight}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginTop: spacing.md },
  pair: { flexDirection: 'row', gap: spacing.md },
  input: {
    marginTop: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm,
    paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'Outfit_400Regular', fontSize: 14,
    color: colors.textDark, backgroundColor: colors.warmWhite,
  },
  summary: {
    marginTop: spacing.xl, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.warmWhite,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footnote: { ...type.bodySmall, textAlign: 'center', marginTop: spacing.sm },
});
