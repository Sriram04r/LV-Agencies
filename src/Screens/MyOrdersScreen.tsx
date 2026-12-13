import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList, MainTabParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice, type OrderStatus } from '../types/models';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Orders'>,
  NativeStackScreenProps<MainStackParamList>
>;

const FILTER_TABS = ['All', 'Pending', 'Delivered'] as const;

function getStatusStyle(status: OrderStatus) {
  if (status === 'Delivered') {
    return { bg: colors.successSoft, text: colors.success };
  }
  if (status === 'Processing' || status === 'Out for Delivery') {
    return { bg: colors.warningSoft, text: colors.warning };
  }
  return { bg: colors.primarySoft, text: colors.primary };
}

export default function MyOrdersScreen({ navigation }: Props) {
  const { orders } = useCart();
  const [filter, setFilter] = useState<(typeof FILTER_TABS)[number]>('All');

  const visibleOrders = useMemo(() => {
    if (filter === 'All') return orders;
    if (filter === 'Delivered') return orders.filter((o) => o.status === 'Delivered');
    return orders.filter((o) => o.status !== 'Delivered');
  }, [filter, orders]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="My Orders" onBack={() => navigation.navigate('Home')} />

      <View style={styles.tabsRow}>
        {FILTER_TABS.map((tab) => {
          const active = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setFilter(tab)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {visibleOrders.map((order) => {
          const badge = getStatusStyle(order.status);
          const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
          const timeLabel =
            order.timeLabel ||
            new Date(order.createdAt).toLocaleTimeString('en-IN', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            });

          return (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.topRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.orderId}>
                    {order.dateLabel} • {timeLabel}
                  </Text>
                  <Text style={styles.meta}>
                    {order.address.shopName} • {itemCount}{' '}
                    {itemCount === 1 ? 'Case' : 'Cases'}
                  </Text>
                </View>

                <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.statusText, { color: badge.text }]}>{order.status}</Text>
                </View>
              </View>

              <Text style={styles.amount}>{formatPrice(order.total)}</Text>

              <View style={styles.divider} />

              <TouchableOpacity
                style={styles.detailsBtn}
                onPress={() => navigation.navigate('OrderDetails', { orderId: order.id })}
              >
                <Text style={styles.detailsLink}>View Details</Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {visibleOrders.length === 0 ? (
          <Text style={styles.emptyText}>No orders found in this category.</Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  tabPill: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, gap: 12 },
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: { fontSize: 16, fontWeight: '900', color: colors.textPrimary },
  meta: { fontSize: 12, color: colors.textSecondary, marginTop: 3 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  statusText: { fontSize: 12, fontWeight: '800' },
  amount: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginTop: 10 },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: 12 },
  detailsBtn: { alignItems: 'center' },
  detailsLink: { fontSize: 14, fontWeight: '800', color: colors.primary },
  emptyText: { textAlign: 'center', color: colors.textSecondary, marginTop: 32 },
});
