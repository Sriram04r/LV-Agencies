import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import BrandLogo from '../components/common/BrandLogo';
import AppIcon from '../components/common/AppIcon';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { AdminTabParamList } from '../Navigation/AdminNavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice } from '../types/models';

type Props = BottomTabScreenProps<AdminTabParamList, 'Dashboard'>;

export default function AdminDashboardScreen({ navigation }: Props) {
  const { retailer, signOut } = useAuth();
  const {
    allOrders,
    deliveryConfig,
    todayOrderCount,
    updateOrderStatus,
  } = useCart();
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const todayKey = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const pending = allOrders.filter((o) => o.status === 'Order Placed');
    const inProgress = allOrders.filter(
      (o) => o.status === 'Processing' || o.status === 'Out for Delivery',
    );
    const deliveredToday = allOrders.filter(
      (o) => o.status === 'Delivered' && o.createdAt.slice(0, 10) === todayKey,
    );
    const todayRevenue = allOrders
      .filter((o) => o.createdAt.slice(0, 10) === todayKey)
      .reduce((sum, o) => sum + o.total, 0);
    const activeCases = allOrders
      .filter((o) => o.status !== 'Delivered')
      .reduce(
        (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
        0,
      );

    return {
      pending,
      inProgressCount: inProgress.length,
      deliveredTodayCount: deliveredToday.length,
      todayRevenue,
      activeCases,
    };
  }, [allOrders, todayKey]);

  const villageSummary = useMemo(() => {
    const map = new Map<
      string,
      { village: string; orders: number; cases: number; total: number }
    >();
    for (const order of allOrders) {
      if (order.status === 'Delivered') continue;
      const village = (
        order.retailerVillage ||
        order.address.addressLine ||
        'Unknown'
      ).trim();
      const cases = order.items.reduce((s, i) => s + i.quantity, 0);
      const existing = map.get(village) ?? {
        village,
        orders: 0,
        cases: 0,
        total: 0,
      };
      existing.orders += 1;
      existing.cases += cases;
      existing.total += order.total;
      map.set(village, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.orders - a.orders);
  }, [allOrders]);

  const limitNum = Math.max(1, deliveryConfig.maxDeliveriesPerDay || 25);
  const progressPct = Math.min(100, Math.round((todayOrderCount / limitNum) * 100));

  async function handleQuickAccept(orderId: string) {
    setAcceptingId(orderId);
    try {
      await updateOrderStatus(orderId, 'Processing');
    } finally {
      setAcceptingId(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerBrandRow}>
          <BrandLogo compact />
          <View>
            <Text style={styles.kicker}>LV AGENCIES ADMIN</Text>
            <Text style={styles.title} numberOfLines={1}>
              Hi, {retailer?.fullName || 'Sathish'}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Summary Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroKicker}>TODAY&apos;S OPERATIONS</Text>
              <Text style={styles.heroRevenue}>
                {stats.todayRevenue > 0 ? formatPrice(stats.todayRevenue) : '₹0'}
              </Text>
              <Text style={styles.heroSub}>Today&apos;s Order Value</Text>
            </View>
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
                {deliveryConfig.acceptingOrders ? '● Orders Open' : '● Paused'}
              </Text>
            </View>
          </View>

          <View style={styles.capRow}>
            <Text style={styles.capLabel}>Daily Delivery Capacity</Text>
            <Text style={styles.capValue}>
              {todayOrderCount} / {limitNum} ({progressPct}%)
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
        </View>

        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.kpiCard, stats.pending.length > 0 && styles.kpiCardAlert]}
            onPress={() => navigation.navigate('Deliveries')}
          >
            <Text style={styles.kpiLabel}>New Requests</Text>
            <Text
              style={[
                styles.kpiValue,
                stats.pending.length > 0 && styles.kpiValueAlert,
              ]}
            >
              {stats.pending.length}
            </Text>
            <Text style={styles.kpiHint}>Tap to accept ›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.kpiCard}
            onPress={() => navigation.navigate('Deliveries')}
          >
            <Text style={styles.kpiLabel}>In Delivery</Text>
            <Text style={styles.kpiValue}>{stats.inProgressCount}</Text>
            <Text style={styles.kpiHint}>Processing &amp; on way ›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.kpiCard}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.kpiLabel}>Delivered Today</Text>
            <Text style={[styles.kpiValue, styles.kpiValueSuccess]}>
              {stats.deliveredTodayCount}
            </Text>
            <Text style={styles.kpiHint}>View history ›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.kpiCard}
            onPress={() => navigation.navigate('Control')}
          >
            <Text style={styles.kpiLabel}>Cases to Load</Text>
            <Text style={styles.kpiValue}>{stats.activeCases}</Text>
            <Text style={styles.kpiHint}>Loading sheet ›</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate('Deliveries')}
            activeOpacity={0.85}
          >
            <View style={styles.quickIconCircle}>
              <AppIcon name="truck" size={19} color={colors.primary} />
            </View>
            <Text style={styles.quickText}>Delivery Queue</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate('Control')}
            activeOpacity={0.85}
          >
            <View style={styles.quickIconCircle}>
              <AppIcon name="box" size={19} color={colors.primary} />
            </View>
            <Text style={styles.quickText}>Loading Sheet</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => navigation.navigate('History')}
            activeOpacity={0.85}
          >
            <View style={styles.quickIconCircle}>
              <AppIcon name="history" size={19} color={colors.primary} />
            </View>
            <Text style={styles.quickText}>History</Text>
          </TouchableOpacity>
        </View>

        {/* Village-Wise Route Summary */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Active Orders by Village</Text>
          <Text style={styles.sectionSub}>
            Pending &amp; out-for-delivery orders grouped by route
          </Text>

          {villageSummary.length === 0 ? (
            <Text style={styles.emptyText}>No active village deliveries right now.</Text>
          ) : (
            <View style={styles.villageList}>
              {villageSummary.map((v) => (
                <TouchableOpacity
                  key={v.village}
                  activeOpacity={0.85}
                  style={styles.villageRow}
                  onPress={() => navigation.navigate('Deliveries')}
                >
                  <View style={styles.villageLeft}>
                    <View style={styles.inlineIconRow}>
                      <AppIcon name="pin" size={14} color={colors.primary} />
                      <Text style={styles.villageName} numberOfLines={1}>
                        {v.village}
                      </Text>
                    </View>
                    <Text style={styles.villageMeta}>
                      {v.orders} {v.orders === 1 ? 'order' : 'orders'} • {v.cases}{' '}
                      {v.cases === 1 ? 'case' : 'cases'}
                    </Text>
                  </View>
                  <Text style={styles.villageAmount}>{formatPrice(v.total)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Needs Action Now */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Needs Action Now</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Deliveries')}>
              <Text style={styles.viewAll}>Open Queue ›</Text>
            </TouchableOpacity>
          </View>

          {stats.pending.length === 0 ? (
            <Text style={styles.emptyText}>
              All caught up! No pending requests waiting.
            </Text>
          ) : (
            <View style={styles.pendingList}>
              {stats.pending.slice(0, 3).map((order) => {
                const cases = order.items.reduce((s, i) => s + i.quantity, 0);
                const orderTime =
                  order.timeLabel ||
                  new Date(order.createdAt).toLocaleTimeString('en-IN', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  });
                return (
                  <View key={order.id} style={styles.pendingCard}>
                    <View style={styles.pendingInfo}>
                      <Text style={styles.pendingShop} numberOfLines={1}>
                        {order.address.shopName}
                      </Text>
                      <View style={styles.inlineIconRow}>
                        <AppIcon name="pin" size={13} color={colors.primary} />
                        <Text style={styles.pendingVillage} numberOfLines={1}>
                          {order.retailerVillage || order.address.addressLine}
                        </Text>
                      </View>
                      <Text style={styles.pendingMeta}>
                        {order.retailerName ? `${order.retailerName} • ` : ''}
                        {orderTime} • {cases} {cases === 1 ? 'case' : 'cases'} •{' '}
                        {formatPrice(order.total)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.acceptBtn}
                      disabled={acceptingId === order.id}
                      onPress={() => handleQuickAccept(order.id)}
                    >
                      <Text style={styles.acceptBtnText}>
                        {acceptingId === order.id ? '...' : 'Accept'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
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
  headerBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  kicker: { fontSize: 10, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  title: { fontSize: 18, fontWeight: '900', color: colors.textPrimary },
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
  content: { padding: 16, paddingBottom: 28, gap: 14 },
  heroCard: {
    backgroundColor: '#161B22',
    borderRadius: radii.xl,
    padding: 18,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroKicker: {
    color: '#9CA3AF',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  heroRevenue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 4,
  },
  heroSub: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  statePill: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statePillPaused: { backgroundColor: colors.primarySoft },
  statePillText: { fontSize: 11.5, fontWeight: '800', color: colors.success },
  statePillTextPaused: { color: colors.primary },
  capRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 6,
  },
  capLabel: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  capValue: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  kpiCard: {
    width: '48.3%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  kpiCardAlert: {
    borderColor: colors.primary,
    backgroundColor: '#FFF5F5',
  },
  kpiLabel: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  kpiValue: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.textPrimary,
    marginTop: 4,
  },
  kpiValueAlert: { color: colors.primary },
  kpiValueSuccess: { color: colors.success },
  kpiHint: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 4,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.divider,
  },
  quickIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  inlineIconRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  quickText: { fontSize: 11.5, fontWeight: '800', color: colors.textPrimary },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.textPrimary },
  sectionSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  viewAll: { fontSize: 12.5, fontWeight: '800', color: colors.primary },
  villageList: { gap: 8 },
  villageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.inputBg,
    borderRadius: radii.md,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  villageLeft: { flex: 1, paddingRight: 10 },
  villageName: { fontSize: 13.5, fontWeight: '800', color: colors.textPrimary },
  villageMeta: { fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  villageAmount: { fontSize: 14, fontWeight: '900', color: colors.primary },
  pendingList: { gap: 10 },
  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: radii.md,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  pendingInfo: { flex: 1, paddingRight: 10 },
  pendingShop: { fontSize: 14, fontWeight: '900', color: colors.textPrimary },
  pendingVillage: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 1,
  },
  pendingMeta: { fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  acceptBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
  },
  acceptBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  emptyText: {
    fontSize: 12.5,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 10,
  },
});
