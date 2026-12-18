import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import ProductBottleArt from '../components/common/ProductBottleArt';
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatOrderReceiptText, formatPrice, type OrderStatus } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'OrderDetails'>;

const TIMELINE_STEPS: OrderStatus[] = [
  'Order Placed',
  'Processing',
  'Out for Delivery',
  'Delivered',
];

export default function OrderDetailsScreen({ navigation, route }: Props) {
  const { orders, reorderItems } = useCart();
  const order = orders.find((o) => o.id === route.params.orderId) ?? orders[0];
  const currentStepIndex = Math.max(0, TIMELINE_STEPS.indexOf(order.status));
  const timeLabel =
    order.timeLabel ||
    new Date(order.createdAt).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

  function handleDownloadInvoice() {
    Alert.alert(
      'Invoice Ready',
      `Invoice for ${order.address.shopName} (${order.dateLabel}, ₹${order.total}) downloaded.`,
    );
  }

  function handleReorder() {
    reorderItems(order);
    navigation.navigate('MainTabs', { screen: 'Cart' });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title={`Order • ${order.dateLabel}`} onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.orderMeta}>
          {order.dateLabel} at {timeLabel} •{' '}
          <Text style={styles.statusHighlight}>{order.status}</Text>
        </Text>

        {order.items.map((item) => (
          <View key={item.variantId} style={styles.itemCard}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkGlyph}>✓</Text>
            </View>
            <View style={styles.thumbBox}>
              <ProductBottleArt name={item.imageKey} tone={item.tone} size="sm" />
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>
                {item.name} ({item.pack})
              </Text>
              <Text style={styles.itemSub}>
                {formatPrice(item.price)} × {item.quantity}
              </Text>
            </View>
            <Text style={styles.itemTotal}>{formatPrice(item.price * item.quantity)}</Text>
          </View>
        ))}

        <View style={styles.timelineCard}>
          {TIMELINE_STEPS.map((step, index) => {
            const done = index <= currentStepIndex;
            const isLast = index === TIMELINE_STEPS.length - 1;
            return (
              <View key={step} style={styles.timelineRow}>
                <View style={styles.railCol}>
                  <View style={[styles.stepDot, done && styles.stepDotDone]}>
                    {done ? <Text style={styles.stepCheck}>✓</Text> : null}
                  </View>
                  {!isLast ? (
                    <View style={[styles.railLine, done && styles.railLineDone]} />
                  ) : null}
                </View>
                <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{step}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.addressCard}>
          <Text style={styles.addressHeading}>Delivery To</Text>
          <Text style={styles.addressText}>
            {order.address.shopName}, {order.address.addressLine}
          </Text>
          <Text style={styles.addressSub}>
            Slot: {order.deliverySlot} • Payment: {order.paymentMethod}
          </Text>
        </View>

        <PrimaryButton
          title="Download Invoice"
          variant="outline"
          onPress={handleDownloadInvoice}
          style={styles.invoiceBtn}
        />
        <PrimaryButton
          title="Share Bill on WhatsApp"
          variant="outline"
          onPress={() => {
            const text = encodeURIComponent(formatOrderReceiptText(order));
            Linking.openURL(`https://wa.me/?text=${text}`).catch(() => {});
          }}
          style={styles.invoiceBtn}
        />
        <PrimaryButton title="Reorder" onPress={handleReorder} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 28 },
  orderMeta: {
    textAlign: 'center',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  statusHighlight: { color: colors.success, fontWeight: '800' },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.divider,
    marginBottom: 10,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkGlyph: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  thumbBox: {
    width: 48,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  itemSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  itemTotal: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  timelineCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
    marginTop: 4,
    marginBottom: 12,
  },
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 38 },
  railCol: { alignItems: 'center', width: 28, marginRight: 10 },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: { backgroundColor: colors.success, borderColor: colors.success },
  stepCheck: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  railLine: { width: 2, height: 18, backgroundColor: colors.border },
  railLineDone: { backgroundColor: colors.success },
  stepLabel: { fontSize: 14, color: colors.textMuted, paddingTop: 2, fontWeight: '600' },
  stepLabelDone: { color: colors.textPrimary, fontWeight: '700' },
  addressCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    marginBottom: 16,
  },
  addressHeading: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  addressText: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  addressSub: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  invoiceBtn: { marginBottom: 10 },
});
