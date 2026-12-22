import { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProductImage } from '../assets/productImages';
import AppIcon from '../components/common/AppIcon';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCoordinates, openLocationInMaps } from '../Services/locationService';
import { speakPendingOrdersQueue, stopOrderSpeech } from '../Services/voiceOrderService';
import { colors, radii } from '../theme/theme';
import {
  formatOrderReceiptText,
  formatPrice,
  type Order,
  type OrderItem,
  type OrderStatus,
} from '../types/models';

const STATUS_FILTERS: Array<'All' | OrderStatus> = [
  'All',
  'Order Placed',
  'Processing',
  'Out for Delivery',
];

function getNextStatus(status: OrderStatus): { label: string; next: OrderStatus } | null {
  if (status === 'Order Placed') return { label: 'Accept Order', next: 'Processing' };
  if (status === 'Processing') return { label: 'Out for Delivery', next: 'Out for Delivery' };
  if (status === 'Out for Delivery') return { label: 'Mark Delivered', next: 'Delivered' };
  return null;
}

function getBadgeColors(status: OrderStatus) {
  if (status === 'Delivered') return { bg: colors.successSoft, text: colors.success };
  if (status === 'Processing' || status === 'Out for Delivery') {
    return { bg: colors.warningSoft, text: colors.warning };
  }
  return { bg: colors.primarySoft, text: colors.primary };
}

export default function AdminOrdersScreen() {
  const { signOut } = useAuth();
  const { allOrders, deliveryConfig, todayOrderCount, updateOrderStatus, verifyOrderPayment } =
    useCart();
  const [filter, setFilter] = useState<'All' | OrderStatus>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [readingQueue, setReadingQueue] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<{
    orderId: string;
    shopName: string;
    productName: string;
    items: OrderItem[];
  } | null>(null);

  function openProductBreakdown(order: Order, productName: string) {
    const matching = order.items.filter((i) => i.name === productName);
    setInspectTarget({
      orderId: order.id,
      shopName: order.address.shopName,
      productName,
      items: matching,
    });
  }

  const visibleOrders = useMemo(() => {
    const activeOrders = allOrders.filter((o) => o.status !== 'Delivered');
    if (filter === 'All') return activeOrders;
    return activeOrders.filter((o) => o.status === filter);
  }, [allOrders, filter]);

  async function handleAdvance(orderId: string, nextStatus: OrderStatus) {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerBrandRow}>
          <BrandLogo compact />
          <View>
            <Text style={styles.kicker}>LV AGENCIES ADMIN</Text>
            <Text style={styles.title}>Delivery Queue</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.limitBar}>
        <Text style={styles.limitText}>
          Today: <Text style={styles.limitStrong}>{todayOrderCount}</Text> /{' '}
          {deliveryConfig.maxDeliveriesPerDay} deliveries
        </Text>
        <View style={styles.limitBarRight}>
          <TouchableOpacity
            style={[styles.voiceBtn, readingQueue && styles.voiceBtnActive]}
            onPress={() => {
              if (readingQueue) {
                stopOrderSpeech();
                setReadingQueue(false);
                return;
              }
              const pending = allOrders.filter((o) => o.status === 'Order Placed');
              setReadingQueue(true);
              speakPendingOrdersQueue(pending, () => setReadingQueue(false));
            }}
          >
            <Text style={[styles.voiceBtnText, readingQueue && styles.voiceBtnTextActive]}>
              {readingQueue ? '⏹ Stop Voice' : '🔊 Read Pending'}
            </Text>
          </TouchableOpacity>
          <View
            style={[
              styles.statePill,
              !deliveryConfig.acceptingOrders && styles.statePillPaused,
            ]}
          >
            <Text
              style={[
                styles.statePillText,
                !deliveryConfig.acceptingOrders && styles.statePillTextPaused,
              ]}
            >
              {deliveryConfig.acceptingOrders ? 'Orders Open' : 'Paused'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}
      >
        {STATUS_FILTERS.map((tab) => {
          const active = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setFilter(tab)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {visibleOrders.map((order) => {
          const badge = getBadgeColors(order.status);
          const action = getNextStatus(order.status);
          const freeWater = order.items.reduce(
            (sum, i) => sum + i.quantity * (i.freeWaterBottles ?? 0),
            0,
          );

          return (
            <View key={order.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={styles.headerLeft}>
                  <Text style={styles.shopTitle} numberOfLines={1}>
                    {order.address.shopName}
                  </Text>
                  <View style={styles.iconLineRow}>
                    <AppIcon name="pin" size={13} color={colors.primary} />
                    <Text style={styles.villageSubtitle} numberOfLines={2}>
                      {order.retailerVillage || order.address.addressLine}
                    </Text>
                  </View>
                  {order.retailerName ? (
                    <View style={styles.iconLineRow}>
                      <AppIcon name="user" size={13} color={colors.textSecondary} />
                      <Text style={styles.retailerMeta}>{order.retailerName}</Text>
                    </View>
                  ) : null}
                  <View style={styles.iconLineRow}>
                    <AppIcon name="clock" size={12} color={colors.textMuted} />
                    <Text style={styles.orderDate}>
                      Ordered {order.dateLabel} at{' '}
                      {order.timeLabel ||
                        new Date(order.createdAt).toLocaleTimeString('en-IN', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true,
                        })}{' '}
                      • Slot: {order.deliverySlot}
                    </Text>
                  </View>
                </View>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.text }]}>{order.status}</Text>
                </View>
              </View>

              <View style={styles.shopBox}>
                <TouchableOpacity
                  style={styles.iconLineRow}
                  onPress={() =>
                    Linking.openURL(`tel:${order.address.phone}`).catch(() => {})
                  }
                >
                  <AppIcon name="phone" size={13} color={colors.primary} />
                  <Text style={styles.phoneLink}>{order.address.phone}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.itemsBox}>
                {order.items.map((item) => {
                  const itemFree = item.quantity * (item.freeWaterBottles ?? 0);
                  return (
                    <TouchableOpacity
                      key={item.variantId}
                      activeOpacity={0.8}
                      onPress={() => openProductBreakdown(order, item.name)}
                      style={styles.itemRow}
                    >
                      <Image
                        source={getProductImage(item.imageKey)}
                        style={styles.itemThumb}
                        resizeMode="contain"
                      />
                      <View style={styles.itemBody}>
                        <View style={styles.itemTopLine}>
                          <Text style={styles.itemName}>{item.name}</Text>
                          <View style={styles.packBadge}>
                            <Text style={styles.packBadgeText}>{item.pack}</Text>
                          </View>
                        </View>
                        <Text style={styles.itemSub}>
                          {item.quantity} {item.quantity === 1 ? 'case' : 'cases'} ×{' '}
                          {formatPrice(item.price)}
                          {itemFree > 0 ? `  •  +${itemFree} free water` : ''}
                        </Text>
                      </View>
                      <View style={styles.itemRight}>
                        <Text style={styles.itemSubtotal}>
                          {formatPrice(item.price * item.quantity)}
                        </Text>
                        <Text style={styles.tapHint}>Details ›</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
                {freeWater > 0 || order.freeGiftLabel ? (
                  <View style={styles.iconLineRow}>
                    <AppIcon name="gift" size={14} color={colors.success} />
                    <Text style={styles.freeWaterLine}>
                      {order.freeGiftLabel
                        ? `Complimentary: ${order.freeGiftLabel}`
                        : `Total Free Water Bottles: ${freeWater}`}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.cardFooter}>
                <View style={styles.footerLeft}>
                  <Text style={styles.totalLabel}>
                    {order.paymentMethod} • {formatPrice(order.total)}
                  </Text>
                  {order.paymentMethod === 'UPI' ? (
                    <View style={styles.upiMetaRow}>
                      {order.upiRef ? (
                        <Text style={styles.upiRefText}>UTR: {order.upiRef}</Text>
                      ) : null}
                      {order.paymentVerified ? (
                        <Text style={styles.upiVerifiedText}>Verified ✓</Text>
                      ) : (
                        <TouchableOpacity
                          style={styles.verifyBtn}
                          onPress={() => verifyOrderPayment(order.id, true)}
                        >
                          <Text style={styles.verifyBtnText}>Verify UPI</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : null}
                </View>

                {action ? (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    disabled={updatingId === order.id}
                    onPress={() => handleAdvance(order.id, action.next)}
                  >
                    <Text style={styles.actionBtnText}>
                      {updatingId === order.id ? 'Updating...' : action.label}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.completedText}>Completed ✓</Text>
                )}
              </View>

              {(() => {
                const shopLoc = order.location ?? order.address.location;
                return (
                  <View style={styles.locationFooter}>
                    <View style={styles.locationTextCol}>
                      <View style={styles.iconLineRow}>
                        <AppIcon
                          name="pin"
                          size={13}
                          color={shopLoc ? colors.success : colors.textSecondary}
                        />
                        <Text style={styles.locationAddressText} numberOfLines={1}>
                          {order.address.addressLine}
                        </Text>
                      </View>
                      <Text style={styles.locationCoordText}>
                        {shopLoc
                          ? `Exact GPS: ${formatCoordinates(shopLoc)}`
                          : 'GPS not pinned yet — opens address search'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.mapBtn, shopLoc && styles.mapBtnGps]}
                      onPress={() => {
                        if (shopLoc) {
                          openLocationInMaps(shopLoc).catch(() => {});
                        } else {
                          const q = encodeURIComponent(
                            `${order.address.shopName}, ${order.address.addressLine}`,
                          );
                          Linking.openURL(
                            `https://www.google.com/maps/search/?api=1&query=${q}`,
                          ).catch(() => {});
                        }
                      }}
                    >
                      <AppIcon
                        name="pin"
                        size={13}
                        color={shopLoc ? '#FFFFFF' : colors.primary}
                      />
                      <Text style={[styles.mapBtnText, shopLoc && styles.mapBtnTextGps]}>
                        {shopLoc ? 'Navigate' : 'Map'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.waShareBtn}
                      onPress={() => {
                        const phone = order.address.phone.replace(/\D/g, '');
                        const target = phone.length === 10 ? `91${phone}` : phone;
                        const text = encodeURIComponent(formatOrderReceiptText(order));
                        Linking.openURL(`https://wa.me/${target}?text=${text}`).catch(() => {});
                      }}
                    >
                      <Text style={styles.waShareText}>WhatsApp Bill</Text>
                    </TouchableOpacity>
                  </View>
                );
              })()}
            </View>
          );
        })}

        {visibleOrders.length === 0 ? (
          <Text style={styles.emptyText}>
            No active deliveries in this status. Delivered orders are in the History tab.
          </Text>
        ) : null}
      </ScrollView>

      <Modal
        visible={!!inspectTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setInspectTarget(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setInspectTarget(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            {inspectTarget ? (
              <>
                <Text style={styles.modalKicker}>
                  ORDER #{inspectTarget.orderId} • {inspectTarget.shopName}
                </Text>
                <Text style={styles.modalTitle}>
                  {inspectTarget.productName} — Pack Sizes
                </Text>
                <Text style={styles.modalSub}>
                  Total:{' '}
                  {inspectTarget.items.reduce((sum, i) => sum + i.quantity, 0)}{' '}
                  {inspectTarget.items.reduce((sum, i) => sum + i.quantity, 0) === 1
                    ? 'case'
                    : 'cases'}{' '}
                  across {inspectTarget.items.length}{' '}
                  {inspectTarget.items.length === 1 ? 'pack size' : 'pack sizes'}
                </Text>

                <View style={styles.modalList}>
                  {inspectTarget.items.map((pItem) => {
                    const pFree = pItem.quantity * (pItem.freeWaterBottles ?? 0);
                    return (
                      <View key={pItem.variantId} style={styles.modalRow}>
                        <Image
                          source={getProductImage(pItem.imageKey)}
                          style={styles.modalThumb}
                          resizeMode="contain"
                        />
                        <View style={styles.modalRowBody}>
                          <View style={styles.packBadgeLarge}>
                            <Text style={styles.packBadgeLargeText}>{pItem.pack}</Text>
                          </View>
                          <Text style={styles.modalRowQty}>
                            {pItem.quantity} {pItem.quantity === 1 ? 'case' : 'cases'} ×{' '}
                            {formatPrice(pItem.price)}
                          </Text>
                          {pFree > 0 ? (
                            <Text style={styles.modalRowFree}>+{pFree} free water bottles</Text>
                          ) : null}
                        </View>
                        <Text style={styles.modalRowTotal}>
                          {formatPrice(pItem.price * pItem.quantity)}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setInspectTarget(null)}
                >
                  <Text style={styles.modalCloseText}>Done</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 66,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kicker: { fontSize: 10, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  title: { fontSize: 19, fontWeight: '900', color: colors.textPrimary },
  headerActions: { flexDirection: 'row', gap: 8 },
  switchBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchText: { fontSize: 12, fontWeight: '800', color: colors.textPrimary },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
  },
  logoutText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  limitBar: {
    backgroundColor: colors.charcoal,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  limitText: { color: '#E5E7EB', fontSize: 13, fontWeight: '600' },
  limitStrong: { color: '#FFFFFF', fontWeight: '900' },
  statePill: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statePillPaused: { backgroundColor: colors.primarySoft },
  statePillText: { fontSize: 11, fontWeight: '800', color: colors.success },
  statePillTextPaused: { color: colors.primary },
  limitBarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  voiceBtn: {
    backgroundColor: '#1E293B',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  voiceBtnActive: { backgroundColor: colors.primary },
  voiceBtnText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  voiceBtnTextActive: { color: '#FFFFFF' },
  chipsScroll: {
    maxHeight: 54,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  chipsRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  headerLeft: { flex: 1 },
  iconLineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  shopTitle: { fontSize: 17, fontWeight: '900', color: colors.textPrimary },
  villageSubtitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  retailerMeta: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  orderDate: { fontSize: 11.5, color: colors.textSecondary, marginTop: 3 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.sm },
  badgeText: { fontSize: 11.5, fontWeight: '800' },
  shopBox: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: colors.inputBg,
  },
  phoneLink: { fontSize: 12.5, fontWeight: '800', color: colors.primary },
  itemsBox: { marginTop: 10, gap: 8 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: radii.md,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  itemThumb: { width: 32, height: 38, marginRight: 10 },
  itemBody: { flex: 1 },
  itemTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemName: { fontSize: 13.5, fontWeight: '800', color: colors.textPrimary },
  packBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  packBadgeText: { fontSize: 11, fontWeight: '800', color: colors.primary },
  itemSub: { fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  itemRight: { alignItems: 'flex-end', marginLeft: 8 },
  itemSubtotal: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  tapHint: { fontSize: 10, fontWeight: '700', color: colors.primary, marginTop: 2 },
  freeWaterLine: { fontSize: 12.5, fontWeight: '800', color: colors.success, marginTop: 2 },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: { fontSize: 14, fontWeight: '900', color: colors.textPrimary },
  footerLeft: { flex: 1, paddingRight: 8 },
  upiMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  upiRefText: { fontSize: 11.5, fontWeight: '700', color: colors.textSecondary },
  upiVerifiedText: { fontSize: 11.5, fontWeight: '800', color: colors.success },
  verifyBtn: {
    backgroundColor: colors.warningSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  verifyBtnText: { fontSize: 11, fontWeight: '800', color: '#92400E' },
  actionBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  actionBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  completedText: { fontSize: 13, fontWeight: '800', color: colors.success },
  locationFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  locationTextCol: { flex: 1 },
  locationAddressText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  locationCoordText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  mapBtnGps: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  mapBtnText: { fontSize: 11.5, fontWeight: '800', color: colors.primary },
  mapBtnTextGps: { color: '#FFFFFF' },
  waShareBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#16A34A',
  },
  waShareText: { fontSize: 11, fontWeight: '800', color: '#166534' },
  emptyText: { textAlign: 'center', color: colors.textSecondary, marginTop: 32 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 18,
  },
  modalKicker: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    marginTop: 4,
  },
  modalSub: {
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  modalList: { gap: 10 },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: radii.md,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  modalThumb: { width: 40, height: 48, marginRight: 12 },
  modalRowBody: { flex: 1, alignItems: 'flex-start' },
  packBadgeLarge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    paddingHorizontal: 9,
    paddingVertical: 3,
    marginBottom: 4,
  },
  packBadgeLargeText: { fontSize: 12.5, fontWeight: '900', color: colors.primary },
  modalRowQty: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  modalRowFree: { fontSize: 11.5, fontWeight: '700', color: colors.success, marginTop: 2 },
  modalRowTotal: { fontSize: 15, fontWeight: '900', color: colors.textPrimary, marginLeft: 8 },
  modalCloseBtn: {
    marginTop: 16,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
