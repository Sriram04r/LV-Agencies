import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import ProductBottleArt from '../components/common/ProductBottleArt';
import ScreenHeader from '../components/common/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { MainStackParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { calculateTetraConversion, formatPrice, type FreeGiftType } from '../types/models';

type Props = NativeStackScreenProps<MainStackParamList, 'OrderSummary'>;

export default function OrderSummaryScreen({ navigation }: Props) {
  const { retailer } = useAuth();
  const {
    cartEntries,
    freeWaterTotal,
    freeGiftType,
    freeGiftExtraPack,
    freeGiftExtraCharge,
    freeGiftLabel,
    setFreeGiftType,
    setFreeGiftExtraPack,
    selectedAddress,
    deliverySlot,
    deliverySlots,
    deliveryConfig,
    isDailyLimitReached,
    setDeliverySlot,
    subtotal,
    deliveryCharge,
    cartTotal,
  } = useCart();

  const tetraConv = calculateTetraConversion(freeWaterTotal);

  const [showSlotPicker, setShowSlotPicker] = useState(false);
  const selectedSlotClosed = deliveryConfig.closedSlots.includes(deliverySlot);
  const notApproved =
    retailer?.approvalStatus === 'pending' || retailer?.approvalStatus === 'blocked';
  const checkoutBlocked = isDailyLimitReached || selectedSlotClosed || notApproved;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Order Summary" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {cartEntries.map(({ variantId, product, variant, quantity }, idx) => (
            <View
              key={variantId}
              style={[styles.itemRow, idx < cartEntries.length - 1 && styles.itemBorder]}
            >
              <View style={styles.thumbBox}>
                <ProductBottleArt
                  name={variant.imageKey}
                  tone={product.tone}
                  labelColor={product.labelColor}
                  size="sm"
                />
              </View>
              <View style={styles.itemMeta}>
                <Text style={styles.itemName}>{product.name}</Text>
                <Text style={styles.itemPack}>
                  {variant.label} × {quantity}
                </Text>
              </View>
              <Text style={styles.itemPrice}>{formatPrice(variant.price * quantity)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionLabel}>Delivery Address</Text>
            <TouchableOpacity onPress={() => navigation.navigate('DeliveryAddress')}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionValue}>
            {selectedAddress.shopName}, {selectedAddress.addressLine}
          </Text>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <Text style={styles.sectionLabel}>Delivery Slot</Text>
            <TouchableOpacity onPress={() => setShowSlotPicker((prev) => !prev)}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionValue}>{deliverySlot}</Text>

          {showSlotPicker ? (
            <View style={styles.slotsList}>
              {deliverySlots.map((slot) => {
                const isClosed = deliveryConfig.closedSlots.includes(slot);
                return (
                  <TouchableOpacity
                    key={slot}
                    disabled={isClosed}
                    style={[
                      styles.slotChip,
                      deliverySlot === slot && styles.slotChipActive,
                      isClosed && styles.slotChipClosed,
                    ]}
                    onPress={() => {
                      setDeliverySlot(slot);
                      setShowSlotPicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.slotChipText,
                        deliverySlot === slot && styles.slotChipTextActive,
                        isClosed && styles.slotChipTextClosed,
                      ]}
                    >
                      {slot} {isClosed ? '(Full)' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}
        </View>

        {freeWaterTotal > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>🎁 Choose Complimentary Gift</Text>
            <Text style={styles.giftSub}>
              {freeWaterTotal} Water {freeWaterTotal === 1 ? 'Bottle' : 'Bottles'} (₹13 each = ₹
              {tetraConv.creditRupees} value) or swap for ₹8 Tetra Packs:
            </Text>

            <View style={styles.giftOptionsCol}>
              {(
                [
                  {
                    type: 'water' as FreeGiftType,
                    title: `Kinley Water Bottles (${freeWaterTotal} Bottles)`,
                    sub: 'Standard free offer • ₹0 extra',
                  },
                  {
                    type: 'tetra_maaza' as FreeGiftType,
                    title: 'Maaza Tetra Packs (₹8 / pack)',
                    sub:
                      tetraConv.extraPacks > tetraConv.basePacks
                        ? `Choose ${tetraConv.basePacks} Free or ${tetraConv.extraPacks} Packs (+₹${tetraConv.extraPackCharge})`
                        : `${tetraConv.basePacks} Packs Free`,
                  },
                  {
                    type: 'tetra_apple' as FreeGiftType,
                    title: 'Minute Maid Apple Tetra (₹8 / pack)',
                    sub:
                      tetraConv.extraPacks > tetraConv.basePacks
                        ? `Choose ${tetraConv.basePacks} Free or ${tetraConv.extraPacks} Packs (+₹${tetraConv.extraPackCharge})`
                        : `${tetraConv.basePacks} Packs Free`,
                  },
                ]
              ).map((opt) => {
                const active = freeGiftType === opt.type;
                return (
                  <TouchableOpacity
                    key={opt.type}
                    style={[styles.giftCardOption, active && styles.giftCardOptionActive]}
                    onPress={() => setFreeGiftType(opt.type)}
                    activeOpacity={0.85}
                  >
                    <View style={[styles.radioDot, active && styles.radioDotActive]} />
                    <View style={styles.giftOptionBody}>
                      <Text style={[styles.giftOptionTitle, active && styles.giftOptionTitleActive]}>
                        {opt.title}
                      </Text>
                      <Text style={styles.giftOptionSub}>{opt.sub}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {freeGiftType !== 'water' && tetraConv.extraPacks > tetraConv.basePacks ? (
              <View style={styles.tetraCountRow}>
                <TouchableOpacity
                  style={[styles.tetraCountChip, !freeGiftExtraPack && styles.tetraCountChipActive]}
                  onPress={() => setFreeGiftExtraPack(false)}
                >
                  <Text
                    style={[
                      styles.tetraCountText,
                      !freeGiftExtraPack && styles.tetraCountTextActive,
                    ]}
                  >
                    {tetraConv.basePacks} Packs (Free • ₹{tetraConv.remainingCredit} left)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tetraCountChip, freeGiftExtraPack && styles.tetraCountChipActive]}
                  onPress={() => setFreeGiftExtraPack(true)}
                >
                  <Text
                    style={[
                      styles.tetraCountText,
                      freeGiftExtraPack && styles.tetraCountTextActive,
                    ]}
                  >
                    {tetraConv.extraPacks} Packs (Pay +₹{tetraConv.extraPackCharge})
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceVal}>{formatPrice(subtotal)}</Text>
          </View>
          {freeWaterTotal > 0 ? (
            <View style={styles.priceRow}>
              <Text style={styles.freeLabel}>🎁 Complimentary Gift</Text>
              <Text style={styles.freeVal}>{freeGiftLabel}</Text>
            </View>
          ) : null}
          {freeGiftExtraCharge > 0 ? (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Tetra Pack Difference</Text>
              <Text style={styles.priceVal}>+₹{freeGiftExtraCharge}</Text>
            </View>
          ) : null}
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Delivery Charges</Text>
            <Text style={styles.priceVal}>
              {deliveryCharge > 0 ? `₹${deliveryCharge}` : 'Free'}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>{formatPrice(cartTotal)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {checkoutBlocked ? (
          <View style={styles.limitAlert}>
            <Text style={styles.limitAlertText}>
              {retailer?.approvalStatus === 'pending'
                ? 'Your shop registration is pending LV Agencies Admin approval.'
                : retailer?.approvalStatus === 'blocked'
                  ? 'Your shop account is blocked. Contact LV Agencies (+91 97055 67345).'
                  : !deliveryConfig.acceptingOrders
                    ? 'Orders are currently paused by LV Agencies.'
                    : isDailyLimitReached
                      ? 'Daily delivery limit reached. Please try again tomorrow.'
                      : 'Selected delivery slot is full. Please change slot.'}
            </Text>
          </View>
        ) : null}
        <PrimaryButton
          title="Continue to Payment"
          disabled={checkoutBlocked}
          onPress={() => navigation.navigate('PaymentMethod')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  thumbBox: {
    width: 48,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemMeta: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  itemPack: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  itemPrice: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  sectionValue: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  changeLink: { fontSize: 13, fontWeight: '700', color: colors.primary },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: 12 },
  slotsList: { marginTop: 10, gap: 8 },
  slotChip: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotChipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  slotChipClosed: { backgroundColor: colors.inputBg, opacity: 0.6 },
  slotChipText: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  slotChipTextActive: { color: colors.primary, fontWeight: '800' },
  slotChipTextClosed: { color: colors.textMuted },
  limitAlert: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    padding: 10,
    marginBottom: 10,
  },
  limitAlertText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  priceLabel: { fontSize: 14, color: colors.textSecondary },
  priceVal: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  freeLabel: { fontSize: 13.5, fontWeight: '700', color: colors.success },
  freeVal: { fontSize: 13.5, fontWeight: '800', color: colors.success },
  totalLabel: { fontSize: 17, fontWeight: '900', color: colors.textPrimary },
  totalVal: { fontSize: 18, fontWeight: '900', color: colors.textPrimary },
  giftSub: { fontSize: 12, color: colors.textSecondary, marginTop: 4, marginBottom: 10 },
  giftOptionsCol: { gap: 8 },
  giftCardOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
  },
  giftCardOptionActive: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  radioDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  radioDotActive: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  giftOptionBody: { flex: 1 },
  giftOptionTitle: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  giftOptionTitleActive: { color: colors.success },
  giftOptionSub: { fontSize: 11.5, color: colors.textSecondary, marginTop: 1 },
  tetraCountRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  tetraCountChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  tetraCountChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  tetraCountText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  tetraCountTextActive: { color: colors.primary, fontWeight: '800' },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});
