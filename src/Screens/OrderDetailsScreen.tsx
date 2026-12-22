import { useRef, useState, type ComponentRef } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import ViewShot from 'react-native-view-shot';
import PrimaryButton from '../components/buttons/PrimaryButton';
import ProductBottleArt from '../components/common/ProductBottleArt';
import ScreenHeader from '../components/common/ScreenHeader';
import TaxInvoiceBill from '../components/common/TaxInvoiceBill';
import { useAuth } from '../context/AuthContext';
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
  const { retailer } = useAuth();
  const { orders, reorderItems } = useCart();
  const billRef = useRef<ComponentRef<typeof ViewShot>>(null);
  const [busyAction, setBusyAction] = useState<'download' | 'share' | null>(null);
  const order = orders.find((o) => o.id === route.params.orderId) ?? orders[0];
  const currentStepIndex = Math.max(0, TIMELINE_STEPS.indexOf(order.status));
  const timeLabel =
    order.timeLabel ||
    new Date(order.createdAt).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

  async function captureBillImageUri(): Promise<string> {
    if (!billRef.current?.capture) {
      throw new Error('Bill view is not ready.');
    }
    return billRef.current.capture();
  }

  async function handleDownloadInvoice() {
    setBusyAction('download');
    try {
      const perm = await MediaLibrary.requestPermissionsAsync(true);
      if (!perm.granted) {
        Alert.alert(
          'Permission Needed',
          'Please allow Photos/Media permission to save the Tax Invoice to your Gallery.',
        );
        return;
      }
      const uri = await captureBillImageUri();
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('LV Agencies', asset, false).catch(() => {});
      Alert.alert(
        'Invoice Saved to Gallery',
        `Tax Invoice #${order.id} has been saved in your Gallery (LV Agencies album).`,
      );
    } catch {
      Alert.alert(
        'Rebuild Required',
        'To save invoice images to Gallery, please rebuild the Android APK with the new native modules (or use Share Bill on WhatsApp).',
      );
    } finally {
      setBusyAction(null);
    }
  }

  async function handleShareBill() {
    setBusyAction('share');
    try {
      const uri = await captureBillImageUri();
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: `Share LV Agencies Bill #${order.id}`,
        });
        return;
      }
    } catch {
      // Fallback to WhatsApp text receipt if image capture/sharing isn't available yet.
    } finally {
      setBusyAction(null);
    }
    const text = encodeURIComponent(formatOrderReceiptText(order));
    Linking.openURL(`https://wa.me/?text=${text}`).catch(() => {});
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

        <View style={styles.billSection}>
          <Text style={styles.billSectionTitle}>Official Tax Invoice</Text>
          <ViewShot
            ref={billRef}
            options={{ format: 'png', quality: 1 }}
            style={styles.billCaptureWrap}
          >
            <TaxInvoiceBill order={order} gstNumber={retailer?.gstNumber} />
          </ViewShot>
        </View>

        <PrimaryButton
          title={busyAction === 'download' ? 'Saving to Gallery...' : 'Download Invoice'}
          variant="outline"
          disabled={busyAction !== null}
          onPress={handleDownloadInvoice}
          style={styles.invoiceBtn}
        />
        <PrimaryButton
          title={busyAction === 'share' ? 'Preparing Bill...' : 'Share Bill on WhatsApp'}
          variant="outline"
          disabled={busyAction !== null}
          onPress={handleShareBill}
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
  billSection: { marginBottom: 16 },
  billSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  billCaptureWrap: {
    backgroundColor: '#FAF9F5',
    borderRadius: 6,
  },
  invoiceBtn: { marginBottom: 10 },
});
