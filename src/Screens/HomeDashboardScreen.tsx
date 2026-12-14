import { useState } from 'react';
import {
  Image,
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
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { productImages } from '../assets/productImages';
import ProductCard from '../components/cards/ProductCard';
import BrandLogo from '../components/common/BrandLogo';
import WaveHeader from '../components/common/WaveHeader';

const LV_LOGO = require('../assets/images/lv-logo.jpg');
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { MainStackParamList, MainTabParamList } from '../Navigation/Mainnavigator';
import { colors, radii } from '../theme/theme';
import { formatPrice, type OrderStatus } from '../types/models';

const TRACKING_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'Order Placed', label: 'Placed' },
  { status: 'Processing', label: 'Processing' },
  { status: 'Out for Delivery', label: 'On the Way' },
  { status: 'Delivered', label: 'Delivered' },
];

function getStepIndex(status: OrderStatus): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.status === status);
  return idx >= 0 ? idx : 0;
}

function getStatusSummary(status: OrderStatus): string {
  if (status === 'Processing') return 'Accepted by LV Agencies • Packing your cases';
  if (status === 'Out for Delivery') return 'Out for Delivery • Driver is on the way';
  if (status === 'Delivered') return 'Delivered to your shop ✓';
  return 'Order sent • Waiting for LV Agencies confirmation';
}

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<MainStackParamList>
>;

const categoryShortcuts = [
  {
    label: 'Soft Drinks',
    count: '6 items',
    image: productImages.cocaCola1L,
    bg: '#FDECEE',
    fullBleed: false,
  },
  {
    label: 'Juices',
    count: '3 items',
    image: productImages.maazaMain,
    bg: '#FFF4E0',
    fullBleed: false,
  },
  {
    label: 'Water',
    count: '3 packs',
    image: productImages.kinleyWaterCategory,
    bg: '#E8F4FD',
    fullBleed: true,
  },
  {
    label: 'Soda',
    count: '3 items',
    image: productImages.kinleySodaCategory,
    bg: '#EEF2FF',
    fullBleed: true,
  },
] as const;

const POPULAR_IDS = ['coca-cola', 'thums-up', 'sprite', 'fanta', 'limca', 'maaza'];

function RedBellIcon({ hasDot }: { hasDot?: boolean }) {
  return (
    <View style={iconStyles.bellWrap}>
      <View style={iconStyles.bellKnob} />
      <View style={iconStyles.bellDome} />
      <View style={iconStyles.bellRim} />
      <View style={iconStyles.bellClapper} />
      {hasDot ? <View style={iconStyles.bellDot} /> : null}
    </View>
  );
}

function SearchMagnifierIcon() {
  return (
    <View style={iconStyles.searchWrap}>
      <View style={iconStyles.searchCircle} />
      <View style={iconStyles.searchHandle} />
    </View>
  );
}

export default function HomeDashboardScreen({ navigation }: Props) {
  const { retailer } = useAuth();
  const {
    products,
    orders,
    cartCount,
    cartTotal,
    freeWaterTotal,
    wishlist,
    getProductCartCount,
    addToCart,
    removeFromCart,
    toggleWishlist,
  } = useCart();
  const [search, setSearch] = useState('');
  const [logoModalVisible, setLogoModalVisible] = useState(false);

  const trimmedSearch = search.trim().toLowerCase();
  const displayedProducts = trimmedSearch
    ? products.filter((p) => p.name.toLowerCase().includes(trimmedSearch))
    : POPULAR_IDS.map((id) => products.find((p) => p.id === id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p),
    );

  const activeOrder = orders.find((o) => o.status !== 'Delivered');

  return (
    <View style={styles.root}>
      <WaveHeader height={68} absolute />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            cartCount > 0 && styles.contentWithCartBar,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header */}
          <View style={styles.topBar}>
            <View style={styles.topLeft}>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => setLogoModalVisible(true)}
                hitSlop={6}
              >
                <BrandLogo compact />
              </TouchableOpacity>
              <View style={styles.shopPill}>
                <Text style={styles.shopPillText} numberOfLines={1}>
                  {retailer?.shopName || 'LV Retailer'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.bellButton}
              onPress={() => navigation.navigate('Orders')}
              activeOpacity={0.75}
              hitSlop={8}
            >
              <RedBellIcon hasDot={orders.length > 0} />
            </TouchableOpacity>
          </View>

          {/* Greeting */}
          <View style={styles.greetingBlock}>
            <Text style={styles.greeting}>
              Hello, {retailer?.fullName || 'Retailer'}
            </Text>
            <Text style={styles.subGreeting}>
              Lakshmi Venkateswara Agencies • Undrajavaram
            </Text>
          </View>

          {/* Approval Status Banner */}
          {retailer?.approvalStatus === 'pending' || retailer?.approvalStatus === 'blocked' ? (
            <View style={styles.approvalBanner}>
              <Text style={styles.approvalBannerText}>
                {retailer.approvalStatus === 'pending'
                  ? 'Account Pending Approval: LV Agencies will approve your shop shortly before you can place orders.'
                  : 'Account Blocked: Please contact LV Agencies (+91 97055 67345) to reactivate your shop.'}
              </Text>
            </View>
          ) : null}

          {/* Hero Banner */}
          <TouchableOpacity
            activeOpacity={0.92}
            style={styles.heroWrap}
            onPress={() => navigation.navigate('Products', { category: 'Soft Drinks' })}
          >
            <View style={styles.heroBanner}>
              <View style={styles.heroCopy}>
                <View style={styles.heroTag}>
                  <Text style={styles.heroTagText}>WHOLESALE DEALS</Text>
                </View>
                <Text style={styles.heroTitle}>Refresh{'\n'}Your Store</Text>
                <Text style={styles.heroSub}>
                  with <Text style={styles.heroSubItalic}>Coca-Cola</Text>
                </Text>
                <View style={styles.heroCta}>
                  <Text style={styles.heroCtaText}>Order Cases ›</Text>
                </View>
              </View>

              <View style={styles.heroMediaSlot}>
                <Image
                  source={productImages.heroBanner}
                  style={styles.heroMediaImage}
                  resizeMode="cover"
                />
                <View style={styles.heroFadeA} pointerEvents="none" />
                <View style={styles.heroFadeB} pointerEvents="none" />
              </View>
            </View>
          </TouchableOpacity>

          {/* Live Order Tracking Card (active orders only) */}
          {activeOrder ? (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.trackCard}
              onPress={() => navigation.navigate('OrderDetails', { orderId: activeOrder.id })}
            >
              <View style={styles.trackTopRow}>
                <View>
                  <Text style={styles.trackKicker}>
                    LIVE ORDER TRACKING • {activeOrder.dateLabel}
                  </Text>
                  <Text style={styles.trackSub}>
                    {activeOrder.items.reduce((s, i) => s + i.quantity, 0)} cases •{' '}
                    {formatPrice(activeOrder.total)}
                  </Text>
                </View>
                <View style={styles.orderStatusPill}>
                  <View style={styles.statusDot} />
                  <Text style={styles.orderStatusText}>{activeOrder.status}</Text>
                </View>
              </View>

              <Text style={styles.trackDesc}>{getStatusSummary(activeOrder.status)}</Text>

              <View style={styles.stepsRow}>
                {TRACKING_STEPS.map((step, idx) => {
                  const activeIdx = getStepIndex(activeOrder.status);
                  const reached = idx <= activeIdx;
                  const isCurrent = idx === activeIdx;
                  return (
                    <View key={step.status} style={styles.stepItem}>
                      <View style={styles.stepLineRow}>
                        {idx > 0 ? (
                          <View
                            style={[styles.stepConnector, reached && styles.stepConnectorActive]}
                          />
                        ) : (
                          <View style={styles.stepSpacer} />
                        )}
                        <View
                          style={[
                            styles.stepDot,
                            reached && styles.stepDotReached,
                            isCurrent && styles.stepDotCurrent,
                          ]}
                        />
                        {idx < TRACKING_STEPS.length - 1 ? (
                          <View
                            style={[
                              styles.stepConnector,
                              idx < activeIdx && styles.stepConnectorActive,
                            ]}
                          />
                        ) : (
                          <View style={styles.stepSpacer} />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.stepLabel,
                          reached && styles.stepLabelActive,
                        ]}
                        numberOfLines={1}
                      >
                        {step.label}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <Text style={styles.trackFooterLink}>Tap to view full tracking & invoice ›</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.88}
              style={styles.schemeStrip}
              onPress={() => navigation.navigate('Products', { category: 'Soft Drinks' })}
            >
              <Text style={styles.schemeText}>
                🎁 Free Offer: Get 2–3 Water Bottles Free on 250 ml, 1 L & 2.25 L cases
              </Text>
            </TouchableOpacity>
          )}

          {/* Search Input */}
          <View style={styles.searchBox}>
            <SearchMagnifierIcon />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search Coca-Cola, Thums Up, Maaza, Water..."
              placeholderTextColor={colors.placeholder}
              style={styles.searchInput}
            />
            {search.length > 0 ? (
              <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
                <Text style={styles.clearText}>✕</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Categories */}
          {!trimmedSearch ? (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Shop by Category</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Products', { category: 'All' })}
                >
                  <Text style={styles.viewAll}>View All ›</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.categoryRow}>
                {categoryShortcuts.map((item) => (
                  <TouchableOpacity
                    key={item.label}
                    style={styles.categoryTile}
                    activeOpacity={0.86}
                    onPress={() => navigation.navigate('Products', { category: item.label })}
                  >
                    <View
                      style={[
                        styles.categoryIconBox,
                        { backgroundColor: item.bg },
                        item.fullBleed && styles.categoryIconBoxFull,
                      ]}
                    >
                      <Image
                        source={item.image}
                        style={styles.tileImage}
                        resizeMode={item.fullBleed ? 'cover' : 'contain'}
                      />
                    </View>
                    <Text style={styles.categoryLabel} numberOfLines={1}>
                      {item.label}
                    </Text>
                    <Text style={styles.categoryCount}>{item.count}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : null}

          {/* Popular Products / Search Results */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {trimmedSearch ? `Results (${displayedProducts.length})` : 'Popular Products'}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Products', { category: 'All' })}
            >
              <Text style={styles.viewAll}>All 13 Drinks ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.grid}>
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={getProductCartCount(product)}
                isWishlisted={wishlist.includes(product.id)}
                onPress={() => navigation.navigate('ProductDetails', { productId: product.id })}
                onToggleWishlist={() => toggleWishlist(product.id)}
                onAdd={() => addToCart(product.variants[0].id)}
                onRemove={() => removeFromCart(product.variants[0].id)}
              />
            ))}
          </View>

          {displayedProducts.length === 0 ? (
            <Text style={styles.emptySearch}>No matching drinks found.</Text>
          ) : null}
        </ScrollView>

        {/* Sticky Bottom Cart Bar */}
        {cartCount > 0 ? (
          <TouchableOpacity
            activeOpacity={0.92}
            style={styles.floatingCartBar}
            onPress={() => navigation.navigate('Cart')}
          >
            <View>
              <Text style={styles.cartBarMeta}>
                {cartCount} {cartCount === 1 ? 'Case' : 'Cases'}
                {freeWaterTotal > 0 ? ` • 🎁 ${freeWaterTotal} Free Water` : ''}
              </Text>
              <Text style={styles.cartBarTotal}>{formatPrice(cartTotal)}</Text>
            </View>
            <View style={styles.cartBarCta}>
              <Text style={styles.cartBarCtaText}>View Cart ›</Text>
            </View>
          </TouchableOpacity>
        ) : null}
      </SafeAreaView>

      <Modal
        visible={logoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoModalVisible(false)}
      >
        <Pressable
          style={styles.logoModalBackdrop}
          onPress={() => setLogoModalVisible(false)}
        >
          <View style={styles.logoModalCard}>
            <Image source={LV_LOGO} style={styles.logoModalImage} resizeMode="contain" />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F6F8' },
  safeArea: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 24 },
  contentWithCartBar: { paddingBottom: 92 },
  topBar: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 10,
  },
  shopPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    maxWidth: 180,
  },
  shopPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  bellButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingBlock: {
    marginBottom: 14,
  },
  greeting: {
    fontSize: 23,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  subGreeting: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
  },
  approvalBanner: {
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: radii.md,
    padding: 12,
    marginBottom: 12,
  },
  approvalBannerText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#92400E',
    lineHeight: 18,
  },
  heroWrap: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  heroBanner: {
    width: '100%',
    height: 146,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#A3020B',
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  heroCopy: {
    width: '49%',
    paddingLeft: 16,
    paddingRight: 4,
    zIndex: 3,
  },
  heroTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6,
  },
  heroTagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroMediaSlot: {
    width: '54%',
    height: '100%',
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroMediaImage: {
    width: 246,
    height: '100%',
  },
  heroFadeA: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 22,
    backgroundColor: '#A3020B',
    opacity: 0.78,
  },
  heroFadeB: {
    position: 'absolute',
    left: 22,
    top: 0,
    bottom: 0,
    width: 18,
    backgroundColor: '#A3020B',
    opacity: 0.35,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    lineHeight: 24,
    fontWeight: '900',
  },
  heroSub: {
    color: '#FFE4E6',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
  heroSubItalic: {
    fontStyle: 'italic',
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroCta: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  heroCtaText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  trackCard: {
    backgroundColor: colors.charcoal,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  trackTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  trackKicker: {
    color: '#9CA3AF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  trackSub: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 2,
  },
  trackDesc: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
  },
  stepLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  stepSpacer: { flex: 1 },
  stepConnector: {
    flex: 1,
    height: 2.5,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  stepConnectorActive: {
    backgroundColor: '#22C55E',
  },
  stepDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  stepDotReached: {
    backgroundColor: '#22C55E',
  },
  stepDotCurrent: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    marginTop: 5,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  trackFooterLink: {
    color: '#FCA5A5',
    fontSize: 11.5,
    fontWeight: '800',
    marginTop: 10,
    textAlign: 'right',
  },
  orderStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  orderStatusPillDone: {
    backgroundColor: colors.successSoft,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
    marginRight: 6,
  },
  statusDotDone: {
    backgroundColor: colors.success,
  },
  orderStatusText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  schemeStrip: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  schemeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
    textAlign: 'center',
  },
  searchBox: {
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.textPrimary },
  clearText: { fontSize: 14, color: colors.textMuted, fontWeight: '700', paddingLeft: 8 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.textPrimary },
  viewAll: { fontSize: 13, fontWeight: '700', color: colors.primary },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  categoryTile: {
    width: '23%',
    alignItems: 'center',
  },
  categoryIconBox: {
    width: '100%',
    height: 74,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: '#ECEEF2',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    marginBottom: 6,
    overflow: 'hidden',
  },
  categoryIconBoxFull: {
    padding: 0,
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
  categoryLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  categoryCount: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptySearch: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: 20,
    fontSize: 14,
  },
  floatingCartBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 10,
    backgroundColor: colors.charcoal,
    borderRadius: radii.lg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  cartBarMeta: {
    color: '#D1D5DB',
    fontSize: 11.5,
    fontWeight: '700',
  },
  cartBarTotal: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 1,
  },
  cartBarCta: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  cartBarCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  logoModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoModalCard: {
    width: '88%',
    aspectRatio: 0.78,
    backgroundColor: '#FDFCF9',
    borderRadius: radii.xl,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoModalImage: {
    width: '100%',
    height: '100%',
  },
});

const iconStyles = StyleSheet.create({
  bellWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellKnob: {
    width: 4,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginBottom: -1,
  },
  bellDome: {
    width: 14,
    height: 12,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    backgroundColor: colors.primary,
  },
  bellRim: {
    width: 18,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.primary,
  },
  bellClapper: {
    width: 5,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.primary,
    marginTop: 1,
  },
  bellDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.success,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  searchWrap: {
    width: 18,
    height: 18,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#4B5563',
    transform: [{ translateX: -1 }, { translateY: -1 }],
  },
  searchHandle: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#4B5563',
    transform: [{ rotate: '45deg' }],
  },
});
