import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'PaymentResult'>;

export default function PaymentResultScreen({ navigation, route }: Props) {
  const { orderId, amount, success } = route.params;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={[styles.badgeCircle, !success && styles.badgeFailed]}>
          <Text style={styles.badgeGlyph}>{success ? '✓' : '!'}</Text>
        </View>

        <Text style={[styles.heading, !success && styles.headingFailed]}>
          {success ? 'Payment Successful!' : 'Payment Failed'}
        </Text>
        <Text style={styles.subtext}>
          {success
            ? 'Your order has been placed.'
            : 'Something went wrong. Please try another payment method.'}
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.row}>
            <Text style={styles.label}>Order ID</Text>
            <Text style={styles.value}>#{orderId}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Amount Paid</Text>
            <Text style={styles.value}>{formatPrice(amount)}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          {success ? (
            <PrimaryButton
              title="View Order"
              onPress={() => navigation.replace('OrderDetails', { orderId })}
              style={styles.topBtn}
            />
          ) : (
            <PrimaryButton
              title="Retry Payment"
              onPress={() => navigation.replace('PaymentMethod')}
              style={styles.topBtn}
            />
          )}

          <PrimaryButton
            title="Continue Shopping"
            variant="outline"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  badgeCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  badgeFailed: { backgroundColor: colors.error },
  badgeGlyph: { color: '#FFFFFF', fontSize: 40, fontWeight: '900' },
  heading: { fontSize: 22, fontWeight: '900', color: colors.success },
  headingFailed: { color: colors.error },
  subtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    textAlign: 'center',
  },
  summaryCard: {
    width: '100%',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.inputBg,
    padding: 16,
    marginTop: 26,
    gap: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, color: colors.textSecondary },
  value: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  actions: { width: '100%', marginTop: 28 },
  topBtn: { marginBottom: 12 },
});
