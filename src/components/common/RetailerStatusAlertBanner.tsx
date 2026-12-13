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
import type { OrderStatus } from '../../types/models';

function getStatusCopy(status: OrderStatus): { title: string; body: string; badgeBg: string } {
  if (status === 'Processing') {
    return {
      title: '📦 ORDER ACCEPTED • PROCESSING',
      body: 'LV Agencies accepted your request and is packing your cases.',
      badgeBg: '#D97706',
    };
  }
  if (status === 'Out for Delivery') {
    return {
      title: '🚚 OUT FOR DELIVERY',
      body: 'Your beverage stock is on the way to your shop!',
      badgeBg: colors.primary,
    };
  }
  if (status === 'Delivered') {
    return {
      title: '✅ ORDER DELIVERED',
      body: 'Your order has been delivered to your shop.',
      badgeBg: colors.success,
    };
  }
  return {
    title: '🕒 ORDER PLACED',
    body: 'Your order request has been sent to LV Agencies.',
    badgeBg: colors.primary,
  };
}

export default function RetailerStatusAlertBanner({
  onOpenOrder,
}: {
  onOpenOrder: (orderId: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const { retailerStatusAlert, dismissRetailerStatusAlert } = useCart();
  const slideY = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    if (!retailerStatusAlert) return;

    Vibration.vibrate([0, 180, 100, 180]);
    slideY.setValue(-160);
    Animated.spring(slideY, {
      toValue: 0,
      friction: 7,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      dismissRetailerStatusAlert();
    }, 8000);
    return () => clearTimeout(timer);
  }, [retailerStatusAlert, dismissRetailerStatusAlert, slideY]);

  if (!retailerStatusAlert) return null;

  const copy = getStatusCopy(retailerStatusAlert.status);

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
          const id = retailerStatusAlert.id;
          dismissRetailerStatusAlert();
          onOpenOrder(id);
        }}
      >
        <View style={styles.topRow}>
          <View style={[styles.statusBadge, { backgroundColor: copy.badgeBg }]}>
            <Text style={styles.statusBadgeText}>{copy.title}</Text>
          </View>
          <TouchableOpacity onPress={dismissRetailerStatusAlert} hitSlop={8}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.orderLine}>
          {retailerStatusAlert.address.shopName} • {retailerStatusAlert.dateLabel}
        </Text>
        <Text style={styles.bodyLine}>{copy.body}</Text>
        <Text style={styles.tapText}>Tap to Track Order →</Text>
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
  statusBadge: {
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  statusBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  closeText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '800',
  },
  orderLine: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  bodyLine: {
    color: '#E5E7EB',
    fontSize: 12.5,
    marginTop: 2,
  },
  tapText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6,
  },
});
