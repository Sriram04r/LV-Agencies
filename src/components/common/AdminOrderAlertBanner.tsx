import { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../../context/CartContext';
import { colors, radii } from '../../theme/theme';
import { formatPrice } from '../../types/models';

export default function AdminOrderAlertBanner({
  onOpenDeliveries,
}: {
  onOpenDeliveries: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { latestAlertOrder, dismissAlertOrder } = useCart();
  const slideY = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    if (!latestAlertOrder) return;

    Vibration.vibrate([0, 220, 120, 220]);
    slideY.setValue(-160);
    Animated.spring(slideY, {
      toValue: 0,
      friction: 7,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      dismissAlertOrder();
    }, 9000);
    return () => clearTimeout(timer);
  }, [latestAlertOrder, dismissAlertOrder, slideY]);

  if (!latestAlertOrder) return null;

  const orderTime =
    latestAlertOrder.timeLabel ||
    new Date(latestAlertOrder.createdAt).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  const totalCases = latestAlertOrder.items.reduce((sum, i) => sum + i.quantity, 0);
  const retailerLabel = latestAlertOrder.retailerName
    ? `${latestAlertOrder.retailerName} • `
    : '';
  const village =
    latestAlertOrder.retailerVillage || latestAlertOrder.address.addressLine;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          top: Math.max(8, insets.top + 4),
          transform: [{ translateY: slideY }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        style={styles.card}
        onPress={() => {
          dismissAlertOrder();
          onOpenDeliveries();
        }}
      >
        <View style={styles.topRow}>
          <View style={styles.appBadge}>
            <Text style={styles.appBadgeText}>🔔 NEW DELIVERY REQUEST</Text>
          </View>
          <Text style={styles.timeText}>{orderTime}</Text>
          <TouchableOpacity onPress={dismissAlertOrder} hitSlop={8}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.shopLine} numberOfLines={1}>
          {retailerLabel}
          {latestAlertOrder.address.shopName}
        </Text>
        <Text style={styles.villageLine} numberOfLines={2}>
          📍 {village}
        </Text>
        <View style={styles.bottomRow}>
          <Text style={styles.metaText}>
            {totalCases} {totalCases === 1 ? 'case' : 'cases'} •{' '}
            {formatPrice(latestAlertOrder.total)} ({latestAlertOrder.paymentMethod})
          </Text>
          <Text style={styles.tapText}>Open Queue →</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 99,
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1.5,
    borderColor: colors.primary,
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  appBadge: {
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  appBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  timeText: {
    color: '#FDE68A',
    fontSize: 11.5,
    fontWeight: '800',
    marginLeft: 'auto',
    marginRight: 10,
  },
  closeText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '800',
  },
  shopLine: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  villageLine: {
    color: '#E5E7EB',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  metaText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  tapText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '800',
  },
});
