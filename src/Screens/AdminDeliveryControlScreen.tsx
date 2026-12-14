import { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/buttons/PrimaryButton';
import { useCart } from '../context/CartContext';
import { colors, radii } from '../theme/theme';

export default function AdminDeliveryControlScreen() {
  const {
    allOrders,
    deliverySlots,
    deliveryConfig,
    todayOrderCount,
    updateDeliveryConfig,
  } = useCart();

  const [maxDeliveries, setMaxDeliveries] = useState(
    String(deliveryConfig.maxDeliveriesPerDay),
  );
  const [acceptingOrders, setAcceptingOrders] = useState(deliveryConfig.acceptingOrders);
  const [closedSlots, setClosedSlots] = useState<string[]>(deliveryConfig.closedSlots);
  const [upiId, setUpiId] = useState(deliveryConfig.upiId ?? '9705567345@ybl');
  const [saving, setSaving] = useState(false);

  const loadingSummary = useMemo(() => {
    const map: Record<string, { name: string; pack: string; qty: number }> = {};
    let freeWater = 0;

    for (const order of allOrders) {
      if (order.status === 'Delivered') continue;
      for (const item of order.items) {
        const key = `${item.name}__${item.pack}`;
        if (!map[key]) map[key] = { name: item.name, pack: item.pack, qty: 0 };
        map[key].qty += item.quantity;
        freeWater += item.quantity * (item.freeWaterBottles ?? 0);
      }
    }

    return { items: Object.values(map), freeWater };
  }, [allOrders]);

  function adjustLimit(delta: number) {
    const current = parseInt(maxDeliveries, 10) || 0;
    const next = Math.max(1, current + delta);
    setMaxDeliveries(String(next));
  }

  function toggleSlot(slot: string) {
    setClosedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  }

  async function handleSave() {
    const parsed = Math.max(1, parseInt(maxDeliveries, 10) || 25);
    setSaving(true);
    try {
      await updateDeliveryConfig({
        maxDeliveriesPerDay: parsed,
        acceptingOrders,
        closedSlots,
        upiId: upiId.trim() || '9705567345@ybl',
      });
      Alert.alert(
        'Delivery Settings Saved',
        `Daily cap set to ${parsed} deliveries (${acceptingOrders ? 'Accepting Orders' : 'Paused'}).`,
      );
    } catch {
      Alert.alert('Save Failed', 'Could not update delivery settings in Firestore.');
    } finally {
      setSaving(false);
    }
  }

  const limitNum = Math.max(1, parseInt(maxDeliveries, 10) || 25);
  const progressPct = Math.min(100, Math.round((todayOrderCount / limitNum) * 100));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.kicker}>DELIVERY CAPACITY & DISPATCH</Text>
        <Text style={styles.title}>Control Center</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Daily Cap Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Daily Delivery Limit</Text>
          <Text style={styles.cardSub}>
            Booked Today: {todayOrderCount} / {limitNum} deliveries ({progressPct}%)
          </Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>

          <View style={styles.stepperRow}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => adjustLimit(-5)}>
              <Text style={styles.stepText}>−5</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => adjustLimit(-1)}>
              <Text style={styles.stepText}>−1</Text>
            </TouchableOpacity>
            <TextInput
              value={maxDeliveries}
              onChangeText={setMaxDeliveries}
              keyboardType="number-pad"
              style={styles.limitInput}
            />
            <TouchableOpacity style={styles.stepBtn} onPress={() => adjustLimit(1)}>
              <Text style={styles.stepText}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stepBtn} onPress={() => adjustLimit(5)}>
              <Text style={styles.stepText}>+5</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <Text style={styles.switchTitle}>Accepting New Orders</Text>
              <Text style={styles.switchSub}>
                Turn off to pause deliveries (e.g. Sunday or full vehicle)
              </Text>
            </View>
            <Switch
              value={acceptingOrders}
              onValueChange={setAcceptingOrders}
              trackColor={{ false: colors.border, true: colors.primarySoft }}
              thumbColor={acceptingOrders ? colors.primary : colors.textMuted}
            />
          </View>

          <Text style={styles.upiFieldLabel}>Agency UPI ID (for Retailer Payments)</Text>
          <TextInput
            value={upiId}
            onChangeText={setUpiId}
            placeholder="e.g. 9705567345@ybl"
            placeholderTextColor={colors.placeholder}
            autoCapitalize="none"
            style={styles.upiFieldInput}
          />
        </View>

        {/* Slot Availability */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery Slots</Text>
          <Text style={styles.cardSub}>Tap a slot to mark it Open or Full</Text>

          {deliverySlots.map((slot) => {
            const isClosed = closedSlots.includes(slot);
            return (
              <TouchableOpacity
                key={slot}
                onPress={() => toggleSlot(slot)}
                style={[styles.slotRow, isClosed && styles.slotRowClosed]}
              >
                <Text style={styles.slotLabel}>{slot}</Text>
                <View style={[styles.slotPill, isClosed && styles.slotPillClosed]}>
                  <Text style={[styles.slotPillText, isClosed && styles.slotPillTextClosed]}>
                    {isClosed ? 'Full / Closed' : 'Open'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <PrimaryButton
            title={saving ? 'Saving...' : 'Save Delivery Settings'}
            onPress={handleSave}
            disabled={saving}
            style={styles.saveBtn}
          />
        </View>

        {/* Godown Loading Sheet */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Godown Loading Sheet</Text>
          <Text style={styles.cardSub}>
            Total pending cases to load for active deliveries
          </Text>

          {loadingSummary.items.length === 0 ? (
            <Text style={styles.emptyText}>No pending deliveries to load right now.</Text>
          ) : (
            <View style={styles.sheetList}>
              {loadingSummary.items.map((item) => (
                <View key={`${item.name}-${item.pack}`} style={styles.sheetRow}>
                  <View style={styles.sheetLeft}>
                    <Text style={styles.sheetName}>{item.name}</Text>
                    <View style={styles.sheetPackPill}>
                      <Text style={styles.sheetPackText}>{item.pack}</Text>
                    </View>
                  </View>
                  <Text style={styles.sheetQty}>{item.qty} cases</Text>
                </View>
              ))}
              {loadingSummary.freeWater > 0 ? (
                <View style={[styles.sheetRow, styles.freeSheetRow]}>
                  <Text style={styles.freeSheetName}>🎁 Free 1L Water Bottles</Text>
                  <Text style={styles.freeSheetQty}>{loadingSummary.freeWater} bottles</Text>
                </View>
              ) : null}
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
    height: 64,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    justifyContent: 'center',
  },
  kicker: { fontSize: 10, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  title: { fontSize: 19, fontWeight: '900', color: colors.textPrimary },
  content: { padding: 16, gap: 14, paddingBottom: 28 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  cardTitle: { fontSize: 16, fontWeight: '900', color: colors.textPrimary },
  cardSub: { fontSize: 12.5, color: colors.textSecondary, marginTop: 3, marginBottom: 12 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.divider,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: { height: '100%', backgroundColor: colors.primary },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  stepBtn: {
    height: 42,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 13.5, fontWeight: '800', color: colors.textPrimary },
  limitInput: {
    flex: 1,
    height: 42,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  switchCopy: { flex: 1, paddingRight: 12 },
  switchTitle: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  switchSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  upiFieldLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 14,
    marginBottom: 6,
  },
  upiFieldInput: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.divider,
    marginBottom: 8,
  },
  slotRowClosed: { backgroundColor: colors.inputBg },
  slotLabel: { fontSize: 13.5, fontWeight: '700', color: colors.textPrimary },
  slotPill: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  slotPillClosed: { backgroundColor: colors.primarySoft },
  slotPillText: { fontSize: 11.5, fontWeight: '800', color: colors.success },
  slotPillTextClosed: { color: colors.primary },
  saveBtn: { marginTop: 8 },
  sheetList: { gap: 8 },
  sheetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  sheetLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  sheetName: { fontSize: 13.5, fontWeight: '700', color: colors.textPrimary },
  sheetPackPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  sheetPackText: { fontSize: 11, fontWeight: '800', color: colors.primary },
  sheetQty: { fontSize: 13.5, fontWeight: '800', color: colors.primary },
  freeSheetRow: { borderBottomWidth: 0, paddingTop: 4 },
  freeSheetName: { fontSize: 13.5, fontWeight: '800', color: colors.success },
  freeSheetQty: { fontSize: 13.5, fontWeight: '900', color: colors.success },
  emptyText: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', paddingVertical: 10 },
});
