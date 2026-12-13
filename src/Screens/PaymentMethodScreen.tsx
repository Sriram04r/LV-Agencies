import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice, type PaymentMethodType } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'PaymentMethod'>;

const PAYMENT_OPTIONS: Array<{ id: PaymentMethodType; label: string; icon: AppIconName }> = [
  { id: 'UPI', label: 'UPI', icon: 'upi' },
  { id: 'CARD', label: 'Debit / Credit Card', icon: 'card' },
  { id: 'NETBANKING', label: 'Net Banking', icon: 'bank' },
  { id: 'COD', label: 'Cash on Delivery', icon: 'cash' },
];

export default function PaymentMethodScreen({ navigation, route }: Props) {
  const { cartTotal, placeOrder } = useCart();
  const [selected, setSelected] = useState<PaymentMethodType>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const fromSettings = route.params?.fromSettings ?? false;

  async function handleConfirm() {
    if (fromSettings) {
      const label = PAYMENT_OPTIONS.find((o) => o.id === selected)?.label ?? selected;
      Alert.alert('Default Payment Saved', `Preferred payment method set to ${label}.`);
      navigation.goBack();
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    try {
      const order = await placeOrder(selected);
      navigation.replace('PaymentResult', {
        orderId: order.id,
        amount: order.total,
        success: true,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save order. Please try again.';
      Alert.alert('Order Failed', message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Payment Method" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {PAYMENT_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <TouchableOpacity
              key={option.id}
              activeOpacity={0.85}
              onPress={() => setSelected(option.id)}
              style={[styles.optionCard, isSelected && styles.optionCardActive]}
            >
              <View style={styles.iconBadge}>
                <AppIcon name={option.icon} size={20} color={colors.primary} />
              </View>
              <Text style={styles.optionLabel}>{option.label}</Text>
              <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                {isSelected ? <View style={styles.radioInner} /> : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {!fromSettings ? (
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>{formatPrice(cartTotal)}</Text>
          </View>
        ) : null}
        <PrimaryButton
          title={
            fromSettings
              ? 'Save Payment Method'
              : submitting
                ? 'Placing Order...'
                : 'Pay Now'
          }
          onPress={handleConfirm}
          disabled={submitting}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  optionCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF9F9',
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: { fontSize: 18 },
  optionLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: { borderColor: colors.primary },
  radioInner: { width: 11, height: 11, borderRadius: 5.5, backgroundColor: colors.primary },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  totalLabel: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  totalValue: { fontSize: 18, fontWeight: '900', color: colors.textPrimary },
});
