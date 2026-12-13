import { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProductImage } from '../assets/productImages';
import AppIcon from '../components/common/AppIcon';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors, radii } from '../theme/theme';
import { formatPrice, type Order, type OrderItem } from '../types/models';

export default function AdminHistoryScreen() {
  const { signOut } = useAuth();
  const { allOrders } = useCart();
  const [search, setSearch] = useState('');
  const [inspectTarget, setInspectTarget] = useState<{
    orderId: string;
    shopName: string;
    productName: string;
    items: OrderItem[];
  } | null>(null);

  const deliveredOrders = useMemo(
    () => allOrders.filter((o) => o.status === 'Delivered'),
    [allOrders],
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return deliveredOrders;
    return deliveredOrders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.address.shopName.toLowerCase().includes(q) ||
        o.address.phone.toLowerCase().includes(q),
    );
  }, [deliveredOrders, search]);

  const totalRevenue = useMemo(
    () => deliveredOrders.reduce((sum, o) => sum + o.total, 0),
    [deliveredOrders],
  );

  function openProductBreakdown(order: Order, productName: string) {
    setInspectTarget({
      orderId: order.id,
      shopName: order.address.shopName,
      productName,
      items: order.items.filter((i) => i.name === productName),
    });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerBrandRow}>
          <BrandLogo compact />
          <View>
            <Text style={styles.kicker}>LV AGENCIES ADMIN</Text>
            <Text style={styles.title}>Delivery History</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.summaryBar}>
        <View>
          <Text style={styles.summaryLabel}>Delivered Orders</Text>
          <Text style={styles.summaryValue}>{deliveredOrders.length}</Text>
        </View>
        <View style={styles.summaryRight}>
          <Text style={styles.summaryLabel}>Total Delivered Value</Text>
          <Text style={styles.summaryValue}>{formatPrice(totalRevenue)}</Text>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchIcon}>
          <AppIcon name="search" size={16} color={colors.textMuted} />
        </View>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by Order ID, shop name, or phone..."
          placeholderTextColor={colors.placeholder}
          style={styles.searchInput}
        />
      </View>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {filteredOrders.map((order) => {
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
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Delivered ✓</Text>
                </View>
              </View>

              <View style={styles.shopBox}>
                <TouchableOpacity
                  style={styles.iconLineRow}
                  onPress={() => Linking.openURL(`tel:${order.address.phone}`).catch(() => {})}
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
                {freeWater > 0 ? (
                  <View style={styles.iconLineRow}>
                    <AppIcon name="gift" size={14} color={colors.success} />
                    <Text style={styles.freeWaterLine}>
                      Total Free Water Bottles: {freeWater}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.totalLabel}>
                  {order.paymentMethod} • {formatPrice(order.total)}
                </Text>
                <Text style={styles.completedText}>Completed</Text>
              </View>
            </View>
          );
        })}

        {filteredOrders.length === 0 ? (
          <Text style={styles.emptyText}>No delivered orders found.</Text>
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
  summaryBar: {
    backgroundColor: colors.charcoal,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryRight: { alignItems: 'flex-end' },
  summaryLabel: { fontSize: 11, color: '#CBD5E1', fontWeight: '600' },
  summaryValue: { fontSize: 16, color: '#FFFFFF', fontWeight: '900', marginTop: 2 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: { fontSize: 14, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.textPrimary },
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
  badge: {
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  badgeText: { fontSize: 11.5, fontWeight: '800', color: colors.success },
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
  completedText: { fontSize: 12.5, fontWeight: '800', color: colors.success },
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
