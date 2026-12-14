import { useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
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

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethodType;
  label: string;
  sub: string;
  icon: AppIconName;
}> = [
  {
    id: 'UPI',
    label: 'Pay via UPI',
    sub: 'GPay, PhonePe, Paytm (0% fee)',
    icon: 'upi',
  },
  {
    id: 'COD',
    label: 'Cash on Delivery',
    sub: 'Pay cash or UPI at your shop on delivery',
    icon: 'cash',
  },
];

export default function PaymentMethodScreen({ navigation, route }: Props) {
  const { cartTotal, deliveryConfig, selectedAddress, placeOrder } = useCart();
  const [selected, setSelected] = useState<PaymentMethodType>('UPI');
  const [upiRef, setUpiRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fromSettings = route.params?.fromSettings ?? false;

  const agencyUpiId = (deliveryConfig.upiId || '9705567345@ybl').trim();

  async function handleOpenUpiApp() {
    const note = `LV Agencies - ${selectedAddress.shopName}`;
    const upiUrl = `upi://pay?pa=${encodeURIComponent(agencyUpiId)}&pn=${encodeURIComponent(
      'Lakshmi Venkateswara Agencies',
    )}&am=${cartTotal}&cu=INR&tn=${encodeURIComponent(note)}`;

    try {
      const supported = await Linking.canOpenURL(upiUrl);
      if (!supported) {
        Alert.alert(
          'No UPI App Found',
          `Send ${formatPrice(cartTotal)} to UPI ID: ${agencyUpiId} from GPay/PhonePe/Paytm, then enter the UTR number below.`,
        );
        return;
      }
      await Linking.openURL(upiUrl);
    } catch {
      Alert.alert(
        'Open UPI App Manually',
        `Pay ${formatPrice(cartTotal)} to ${agencyUpiId} in your UPI app, then enter the UTR number below.`,
      );
    }
  }

  async function handleConfirm() {
    if (fromSettings) {
      const label = PAYMENT_OPTIONS.find((o) => o.id === selected)?.label ?? selected;
      Alert.alert('Default Payment Saved', `Preferred payment method set to ${label}.`);
      navigation.goBack();
      return;
    }

    if (selected === 'UPI' && upiRef.trim().length < 6) {
      Alert.alert(
        'Enter UPI Reference / UTR',
        'Please pay via your UPI app and enter the UTR / Transaction Reference number (at least 6 characters), or switch to Cash on Delivery.',
      );
      return;
    }

    if (submitting) return;
    setSubmitting(true);
    try {
      const order = await placeOrder(selected, selected === 'UPI' ? upiRef : undefined);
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
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionLabel}>{option.label}</Text>
                <Text style={styles.optionSub}>{option.sub}</Text>
              </View>
              <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                {isSelected ? <View style={styles.radioInner} /> : null}
              </View>
            </TouchableOpacity>
          );
        })}

        {!fromSettings && selected === 'UPI' ? (
          <View style={styles.upiBox}>
            <Text style={styles.upiKicker}>DIRECT AGENCY UPI PAYMENT</Text>
            <Text style={styles.upiIdLabel}>
              Pay <Text style={styles.upiStrong}>{formatPrice(cartTotal)}</Text> to UPI ID:
            </Text>
            <View style={styles.upiIdPill}>
              <Text style={styles.upiIdText} selectable>
                {agencyUpiId}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.openUpiBtn}
              onPress={handleOpenUpiApp}
              activeOpacity={0.85}
            >
              <AppIcon name="upi" size={18} color="#FFFFFF" />
              <Text style={styles.openUpiBtnText}>
                Open GPay / PhonePe / Paytm
              </Text>
            </TouchableOpacity>

            <Text style={styles.utrLabel}>
              After paying, enter your UPI UTR / Reference Number:
            </Text>
            <TextInput
              value={upiRef}
              onChangeText={setUpiRef}
              placeholder="e.g. 434912345678"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="characters"
              style={styles.utrInput}
            />
          </View>
        ) : null}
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
                : selected === 'UPI'
                  ? 'Confirm UPI Order'
                  : 'Place COD Order'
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
    borderWidth: 1.2,
    borderColor: colors.divider,
    padding: 14,
  },
  optionCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF9F9',
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionTextWrap: { flex: 1 },
  optionLabel: { fontSize: 15.5, fontWeight: '800', color: colors.textPrimary },
  optionSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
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
  upiBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
    marginTop: 4,
  },
  upiKicker: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.7,
  },
  upiIdLabel: {
    fontSize: 13.5,
    color: colors.textSecondary,
    marginTop: 6,
  },
  upiStrong: { fontWeight: '900', color: colors.textPrimary },
  upiIdPill: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  upiIdText: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  openUpiBtn: {
    marginTop: 12,
    height: 46,
    borderRadius: radii.md,
    backgroundColor: '#1F242D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  openUpiBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  utrLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 14,
    marginBottom: 6,
  },
  utrInput: {
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    padding: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  totalLabel: { fontSize: 15, color: colors.textSecondary, fontWeight: '700' },
  totalValue: { fontSize: 18, fontWeight: '900', color: colors.textPrimary },
});
