import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { useCart } from '../../context/CartContext';
import { speakSingleOrder, stopOrderSpeech } from '../../Services/voiceOrderService';
import { colors, radii } from '../../theme/theme';
import { formatPrice } from '../../types/models';

export default function AdminOrderCallModal({
  onOpenDeliveries,
}: {
  onOpenDeliveries: () => void;
}) {
  const { latestAlertOrder, dismissAlertOrder, updateOrderStatus } = useCart();
  const [answered, setAnswered] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!latestAlertOrder) {
      Vibration.cancel();
      stopOrderSpeech();
      setAnswered(false);
      setSpeaking(false);
      return;
    }

    setAnswered(false);
    setSpeaking(false);
    Vibration.vibrate([0, 450, 350, 450, 350, 450], true);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 550, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 550, useNativeDriver: true }),
      ]),
    );
    loop.start();

    return () => {
      loop.stop();
      Vibration.cancel();
      stopOrderSpeech();
    };
  }, [latestAlertOrder, pulse]);

  if (!latestAlertOrder) return null;

  const order = latestAlertOrder;
  const village = order.retailerVillage || order.address.addressLine;

  function handleAnswerCall() {
    Vibration.cancel();
    setAnswered(true);
    setSpeaking(true);
    speakSingleOrder(order, () => setSpeaking(false));
  }

  function handleReplay() {
    setSpeaking(true);
    speakSingleOrder(order, () => setSpeaking(false));
  }

  function handleDismiss() {
    Vibration.cancel();
    stopOrderSpeech();
    dismissAlertOrder();
  }

  async function handleAcceptOrder() {
    setAccepting(true);
    Vibration.cancel();
    stopOrderSpeech();
    try {
      await updateOrderStatus(order.id, 'Processing');
      dismissAlertOrder();
      onOpenDeliveries();
    } finally {
      setAccepting(false);
    }
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={handleDismiss}>
      <View style={styles.screen}>
        <View style={styles.topSection}>
          <Text style={styles.kicker}>
            {answered ? 'ORDER CALL CONNECTED' : 'INCOMING ORDER CALL'}
          </Text>
          <Animated.View
            style={[
              styles.avatarOuter,
              !answered && { transform: [{ scale: pulse }] },
              answered && styles.avatarOuterActive,
            ]}
          >
            <View style={[styles.avatarInner, answered && styles.avatarInnerActive]}>
              <Ionicons name="call" size={34} color="#FFFFFF" />
            </View>
          </Animated.View>

          <Text style={styles.shopName} numberOfLines={2}>
            {order.address.shopName}
          </Text>
          <Text style={styles.shopMeta}>
            {order.retailerShopType || 'Retailer'}
            {order.retailerName ? ` • ${order.retailerName}` : ''}
          </Text>
          <Text style={styles.villageText} numberOfLines={2}>
            📍 {village}
          </Text>
          <Text style={styles.statusHint}>
            {!answered
              ? 'Ringing... Lift call to hear order items'
              : speaking
                ? '🔊 AI Voice reading order...'
                : 'Order readout complete'}
          </Text>
        </View>

        {answered ? (
          <View style={styles.itemsCard}>
            <View style={styles.itemsHeader}>
              <Text style={styles.itemsTitle}>Order #{order.id}</Text>
              <TouchableOpacity style={styles.replayBtn} onPress={handleReplay}>
                <Ionicons name="volume-high" size={14} color="#FFFFFF" />
                <Text style={styles.replayText}>{speaking ? 'Speaking...' : 'Replay'}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.itemsScroll} showsVerticalScrollIndicator={false}>
              {order.items.map((item) => (
                <View key={item.variantId} style={styles.itemRow}>
                  <Text style={styles.itemName}>
                    {item.name} ({item.pack})
                  </Text>
                  <Text style={styles.itemQty}>
                    {item.quantity} {item.quantity === 1 ? 'case' : 'cases'}
                  </Text>
                </View>
              ))}
              {order.freeGiftLabel ? (
                <Text style={styles.giftLine}>🎁 {order.freeGiftLabel}</Text>
              ) : null}
            </ScrollView>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{order.paymentMethod}</Text>
              <Text style={styles.totalVal}>{formatPrice(order.total)}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          {!answered ? (
            <>
              <TouchableOpacity style={styles.circleBtnWrap} onPress={handleDismiss}>
                <View style={[styles.circleBtn, styles.declineBtn]}>
                  <Ionicons name="close" size={30} color="#FFFFFF" />
                </View>
                <Text style={styles.btnLabel}>Dismiss</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.circleBtnWrap} onPress={handleAnswerCall}>
                <View style={[styles.circleBtn, styles.answerBtn]}>
                  <Ionicons name="call" size={28} color="#FFFFFF" />
                </View>
                <Text style={styles.btnLabel}>Lift Call</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.endBtn} onPress={handleDismiss}>
                <Text style={styles.endBtnText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.acceptBtn}
                disabled={accepting}
                onPress={handleAcceptOrder}
              >
                <Text style={styles.acceptBtnText}>
                  {accepting ? 'Accepting...' : 'Accept & Open Queue'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 22,
    paddingTop: 64,
    paddingBottom: 42,
    justifyContent: 'space-between',
  },
  topSection: { alignItems: 'center' },
  kicker: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1.4,
    marginBottom: 24,
  },
  avatarOuter: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  avatarOuterActive: { backgroundColor: 'rgba(59, 130, 246, 0.22)' },
  avatarInner: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInnerActive: { backgroundColor: '#2563EB' },
  shopName: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  shopMeta: {
    fontSize: 14,
    fontWeight: '700',
    color: '#CBD5E1',
    marginTop: 6,
  },
  villageText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#F87171',
    marginTop: 6,
    textAlign: 'center',
  },
  statusHint: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 14,
    fontWeight: '600',
  },
  itemsCard: {
    backgroundColor: '#1E293B',
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
    maxHeight: 230,
  },
  itemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemsTitle: { fontSize: 13.5, fontWeight: '900', color: '#FFFFFF' },
  replayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#2563EB',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  replayText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
  itemsScroll: { maxHeight: 130 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  itemName: { flex: 1, fontSize: 13, fontWeight: '700', color: '#E2E8F0' },
  itemQty: { fontSize: 13, fontWeight: '800', color: '#4ADE80', marginLeft: 8 },
  giftLine: { fontSize: 12, fontWeight: '700', color: '#4ADE80', marginTop: 6 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  totalLabel: { fontSize: 13, fontWeight: '700', color: '#94A3B8' },
  totalVal: { fontSize: 17, fontWeight: '900', color: '#FFFFFF' },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: 14,
  },
  circleBtnWrap: { alignItems: 'center', gap: 8 },
  circleBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtn: { backgroundColor: colors.primary },
  answerBtn: { backgroundColor: '#16A34A' },
  btnLabel: { fontSize: 13, fontWeight: '800', color: '#E2E8F0' },
  endBtn: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  endBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  acceptBtn: {
    flex: 2,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
});
