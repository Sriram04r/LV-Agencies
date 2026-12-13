import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../components/buttons/PrimaryButton';
import AppIcon from '../components/common/AppIcon';
import ProductBottleArt from '../components/common/ProductBottleArt';
import ScreenHeader from '../components/common/ScreenHeader';
import { useCart } from '../context/CartContext';
import type { MainStackParamList, MainTabParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice } from '../types/models';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Cart'>,
  NativeStackScreenProps<MainStackParamList>
>;

export default function ShoppingCartScreen({ navigation }: Props) {
  const {
    cartEntries,
    freeWaterTotal,
    subtotal,
    deliveryCharge,
    cartTotal,
    addToCart,
    removeFromCart,
    deleteFromCart,
  } = useCart();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="My Cart" onBack={() => navigation.navigate('Home')} />

      {cartEntries.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconCircle}>
            <AppIcon name="cart" size={34} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Browse soft drinks, juices, water, and soda to stock your store.
          </Text>
          <PrimaryButton
            title="Browse Products"
            onPress={() => navigation.navigate('Products')}
            style={styles.browseBtn}
          />
        </View>
      ) : (
        <View style={styles.flex}>
          <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {cartEntries.map(({ variantId, product, variant, quantity }) => (
              <View key={variantId} style={styles.cartCard}>
                <View style={styles.thumbBox}>
                  <ProductBottleArt
                    name={variant.imageKey}
                    tone={product.tone}
                    labelColor={product.labelColor}
                    size="sm"
                  />
                </View>

                <View style={styles.itemInfo}>
                  <View style={styles.itemTitleRow}>
                    <Text style={styles.itemName}>{product.name}</Text>
                    <View style={styles.packBadge}>
                      <Text style={styles.packBadgeText}>{variant.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.itemPrice}>
                    {formatPrice(variant.price)} × {quantity} = {formatPrice(variant.price * quantity)}
                  </Text>
                  {variant.freeWaterBottles ? (
                    <Text style={styles.freeTag}>
                      +{variant.freeWaterBottles * quantity} Water Bottles Free
                    </Text>
                  ) : null}
                </View>

                <View style={styles.qtyBox}>
                  <TouchableOpacity
                    onPress={() => removeFromCart(variantId)}
                    style={styles.qtyBtn}
                  >
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{quantity}</Text>
                  <TouchableOpacity onPress={() => addToCart(variantId)} style={styles.qtyBtn}>
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => deleteFromCart(variantId)}
                  style={styles.trashBtn}
                  hitSlop={8}
                >
                  <AppIcon name="trash" size={18} color={colors.primary} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          <View style={styles.summaryPanel}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
            </View>
            {freeWaterTotal > 0 ? (
              <View style={styles.summaryRow}>
                <View style={styles.freeLabelRow}>
                  <AppIcon name="gift" size={14} color={colors.success} />
                  <Text style={styles.freeSummaryLabel}>Free Water Bottles</Text>
                </View>
                <Text style={styles.freeSummaryValue}>{freeWaterTotal} Bottles Free</Text>
              </View>
            ) : null}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Charges</Text>
              <Text style={styles.summaryValue}>
                {deliveryCharge > 0 ? `₹${deliveryCharge}` : 'Free'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(cartTotal)}</Text>
            </View>

            <PrimaryButton
              title="Proceed to Checkout"
              onPress={() => navigation.navigate('DeliveryAddress')}
              style={styles.checkoutBtn}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.background },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  freeLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  browseBtn: { width: 200 },
  listContent: { padding: 16, gap: 12 },
  cartCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  thumbBox: {
    width: 48,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: { flex: 1 },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemName: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  packBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  packBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },
  itemPrice: { fontSize: 12.5, fontWeight: '800', color: colors.textSecondary, marginTop: 4 },
  freeTag: { fontSize: 11, fontWeight: '700', color: colors.success, marginTop: 2 },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 4,
    marginRight: 8,
  },
  qtyBtn: { width: 26, height: 28, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
  qtyText: { fontSize: 13, fontWeight: '800', minWidth: 18, textAlign: 'center', color: colors.textPrimary },
  trashBtn: { padding: 4 },
  trashIcon: { fontSize: 16, color: colors.primary },
  summaryPanel: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 14, color: colors.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  freeSummaryLabel: { fontSize: 13.5, fontWeight: '700', color: colors.success },
  freeSummaryValue: { fontSize: 13.5, fontWeight: '800', color: colors.success },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: 8 },
  totalLabel: { fontSize: 17, fontWeight: '900', color: colors.textPrimary },
  totalValue: { fontSize: 17, fontWeight: '900', color: colors.textPrimary },
  checkoutBtn: { marginTop: 10 },
});
